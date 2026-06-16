---
spec_id: TD-0006
title: Contract Service
type: technical-design
status: approved
created: 2026-05-21
phase: 4
rf_refs:
  - RF09
decision_refs:
  - ADR-0002
  - ADR-0003
  - ADR-0005
  - ADR-0008
  - ADR-0009
  - ADR-0012
  - ADR-0014
  - ADR-0028
related_files:
  - docs/claude/specs/TD-0005-proposal-service.md
  - docs/claude/specs/TD-0007-commission-engine.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0006: Contract Service

## Summary

Define the Contract Service responsible for closing the credit operation: turning an approved proposal into a signed contract with strong consistency guarantees, and emitting `ContractCreated` so downstream services (commission, billing, BI, audit, CRM, notification) can react.

## Problem / request

RF09 requires monitoring the signing flow and recording the successful completion of the operation. Contract is the most consistency-sensitive entity in the platform: financial obligations and commission calculations depend on it. Without a dedicated service, contract data risks coupling with proposal logic or losing audit history.

## Goals

- Persist contract entities with full ACID guarantees.
- Coordinate the signing flow (digital signature provider integration).
- Emit `ContractCreated` and `ContractStatusChanged` events.
- Expose immutable contract artifacts for audit, commission calculation, and customer history.

## Non-goals

- Contract Service does not calculate commissions (TD-0007).
- Contract Service does not handle billing of the SaaS subscription (TD-0008).
- Contract Service does not implement the digital signature primitive itself; it integrates with a signature provider via an adapter.
- Contract Service does not own document storage; it references documents owned by Proposal Service or by a Document Service if introduced later.

## Service responsibilities

Owns: contract entity, signing audit trail, contract status machine, partner reference identifiers, value, term, schedule reference.

Consumes:
- `ProposalApproved` (Kafka) from Proposal Service.

Emits:
- `ContractCreated` (Kafka, Outbox-backed): a contract has been formalized.
- `ContractSigned` (Kafka): all required parties have signed.
- `ContractStatusChanged` (Kafka): for cancellations, distrato, or status updates from the institution.
- `RequestSignature` (RabbitMQ): operational command to the digital signature adapter.

## State machine

```
DRAFT → SIGNATURE_PENDING → PARTIALLY_SIGNED → SIGNED → ACTIVE
                                               ↘ CANCELLED → CLOSED
ACTIVE → CLOSED  (after natural completion or distrato)
```

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0006-REQ-01 | Contract entities live in PostgreSQL with full ACID guarantees and TypeORM-managed schema. | RF09; ADR-0009 | architecture docs |
| TD-0006-REQ-02 | The service uses Transactional Outbox for `ContractCreated`, `ContractSigned`, and `ContractStatusChanged`. | ADR-0003 | architecture docs |
| TD-0006-REQ-03 | The service consumes `ProposalApproved` and creates a draft contract; idempotency on the proposal identifier is required to handle duplicate consumption. | RF09 | distributed-systems requirement |
| TD-0006-REQ-04 | Digital signature requests are dispatched as `RequestSignature` commands via RabbitMQ to a signature provider adapter; retries and DLQ apply. | ADR-0002 | architecture docs |
| TD-0006-REQ-05 | Signature receipt events from the provider update contract status; idempotency must be preserved. | data integrity | distributed-systems requirement |
| TD-0006-REQ-06 | A signed and active contract is immutable except for status transitions defined in the state machine. | RF09; audit docs | data integrity |
| TD-0006-REQ-07 | Tenant isolation: bankers see only contracts they originated; customers (when exposed) see only their own contracts. | security docs | multi-tenant rule |
| TD-0006-REQ-08 | PII (customer document, contract value, schedule) must be masked in logs and DLQs. | LGPD/PII docs | security docs |
| TD-0006-REQ-09 | Audit history of every status transition (timestamp, actor, reason) must be persisted alongside the contract. | RF09; audit docs | architecture docs |
| TD-0006-REQ-10 | `ContractCreated` is the trigger for Commission, Billing visibility, BI, CRM sync, and Audit consumers; the Contract Service must not directly call those services. | ADR-0002 | architecture docs |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0006-01` | When a proposal is approved, a draft contract is created idempotently. |
| `AC-TD-0006-02` | A signature flow can be requested and signed status reflected via signature provider events. |
| `AC-TD-0006-03` | `ContractCreated`, `ContractSigned`, and `ContractStatusChanged` are observable on Kafka. |
| `AC-TD-0006-04` | Invalid state transitions are rejected. |
| `AC-TD-0006-05` | Tenant isolation tests pass. |
| `AC-TD-0006-06` | Audit trail rows exist for every status transition. |
| `AC-TD-0006-07` | PII masking is verified in logs and DLQ payloads. |
| `AC-TD-0006-08` | The Outbox guarantee is verified by an integration test that crashes the service after DB commit and asserts the event is still published on restart. |

## Constraints

1. Strong consistency in PostgreSQL; no Redis or NoSQL primary store for contract state.
2. No service may write to the Contract Service database directly (ADR-0005).
3. Signature provider integration is isolated behind an adapter to allow swapping providers.
4. Outbox is mandatory for all Kafka emissions.
5. Distrato (cancellation after signing) follows the same state machine and emits a status-change event; it does not delete the contract record.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/contract-service/` | New NestJS service |
| `apps/signature-adapter-mock/` | Mock digital signature adapter (MVP; ADR-0028) |
| `libs/event-schemas/` | New contract event types |
| `libs/command-schemas/` | New `RequestSignature` command |
| Commission Service | Consumer of `ContractCreated` and `ContractSigned` |
| Billing Service | Consumer of `ContractCreated` for subscription metrics |
| Audit Service | Consumer of all contract events |
| BI/Analytics Service | Consumer of `ContractCreated` and `ContractStatusChanged` |
| CRM Integration Service | Consumer of `ContractSigned` for sales pipeline updates |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Duplicate contract creation from proposal event redelivery. | Two contracts for one proposal. | Idempotency key on proposal id; uniqueness constraint in DB. |
| Signature provider is unreachable. | Stuck contracts. | RabbitMQ retries with backoff and DLQ; alerting on DLQ depth. |
| Distrato is implemented as deletion. | Lost audit history and broken commission/billing references. | Treat distrato as a status transition; never delete contract rows. |
| Commission calculations run before contract is fully active. | Wrong commission amount. | Commission Service consumes `ContractSigned` (not `ContractCreated`) for actual commission accrual. |
| PII appears in signature provider payloads logged at the adapter. | Compliance breach. | Adapter masks PII before any logging; document fields per provider. |

## Validation plan

Future implementation validation:

1. Unit tests on state machine and idempotency.
2. Integration tests on Outbox publication.
3. End-to-end tests from approved proposal to signed contract via mocked signature provider.
4. Contract tests on signature provider payloads.
5. Security tests on tenant isolation and PII masking.

## Resolved decisions (2026-05-26)

| Topic | Decision | ADR |
| --- | --- | --- |
| Signature provider | `signature-adapter-mock` + WireMock for local walking skeleton | ADR-0028 |
| Wet signature | Out of MVP | ADR-0028 |
| Real provider (Clicksign/ZapSign/DocuSign) | Deferred to post-skeleton ADR | ADR-0028 |

## Open questions

Non-blocking:

1. Legal contract template per product vertical and ownership of template updates.
2. Contract amendment workflow (post-signing modifications).
3. Multi-party signing order rules.
4. Long-term archival policy for signed contracts.
5. Production digital signature provider selection.

## Change log

- 2026-05-21: Created TD-0006 covering RF09 Contract Service.
- 2026-05-26: Approved after P4-Q1/Q2 resolution (ADR-0028); mock signature adapter in scope; wet signature out of MVP.
