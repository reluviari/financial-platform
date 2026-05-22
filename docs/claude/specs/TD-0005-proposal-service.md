---
spec_id: TD-0005
title: Proposal Service
type: technical-design
status: approved
created: 2026-05-21
phase: 3
rf_refs:
  - RF08
decision_refs:
  - ADR-0002
  - ADR-0003
  - ADR-0005
  - ADR-0008
  - ADR-0009
  - ADR-0012
  - ADR-0014
related_files:
  - docs/claude/specs/credit-offer-orchestration-technical-design.md
  - docs/claude/specs/TD-0004-foundation-services.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0005: Proposal Service

## Summary

Define the Proposal Service responsible for formalizing a banker's choice of a ranked offer into a durable proposal, capturing required documents, and submitting it to the chosen partner institution for formal analysis.

## Problem / request

After the Offer Orchestrator returns ranked offers (TD-0001), the banker selects one offer to convert into a formal proposal. RF08 requires that this proposal includes additional information and documents and is sent to the institution for formal analysis. Without a Proposal Service, ranked offers cannot transition into committed credit operations.

## Goals

- Persist proposal entities tied to a banker, customer, simulation, and selected offer.
- Accept document upload references (object storage path, not raw binary in the database).
- Validate completeness rules per product type before dispatch.
- Publish `ProposalCreated` and `ProposalSubmitted` domain events.
- Dispatch operational `SubmitProposal` commands to the relevant Bank Adapter.
- Track proposal status transitions until acceptance, rejection, or cancellation.

## Non-goals

- This spec does not implement contract signing or contract completion (TD-0006).
- This spec does not implement commission calculation (TD-0007).
- This spec does not store raw document binaries; document storage is delegated to S3/object storage.
- This spec does not implement OCR, document validation, or fraud analysis logic; those are out-of-scope partner or future capabilities.

## Service responsibilities

Owns: proposal entity, status machine, document references, submission audit trail.

Consumes:
- `OfferRanked` or selected offer event (mechanism finalized at implementation).
- Banker selection commands from the API Gateway.

Emits:
- `ProposalCreated` (Kafka): a proposal exists and is ready for submission.
- `ProposalSubmitted` (Kafka): proposal sent to the partner institution.
- `ProposalStatusChanged` (Kafka): status updates received from the institution adapter.
- `SubmitProposal` (RabbitMQ): operational command to the chosen Bank Adapter.

## State machine

```
DRAFT → READY_FOR_SUBMISSION → SUBMITTED → IN_ANALYSIS → APPROVED | REJECTED
                              ↘ CANCELLED ←  (any non-terminal state)
APPROVED → READY_FOR_CONTRACT  (handover to Contract Service)
```

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0005-REQ-01 | A proposal must reference a specific simulation, ranked offer, banker, customer, and product. | RF08 | RF08; TD-0001 |
| TD-0005-REQ-02 | Document attachments are stored in object storage (S3-compatible); the Proposal database stores only references and metadata (file name, size, mime type, hash). | LGPD/security docs | architecture docs |
| TD-0005-REQ-03 | The Proposal Service uses Transactional Outbox for `ProposalCreated`, `ProposalSubmitted`, and `ProposalStatusChanged` events. | ADR-0003 | architecture docs |
| TD-0005-REQ-04 | Required document checklists are defined per product type and validated before status moves to READY_FOR_SUBMISSION. | RF08 | RF08 |
| TD-0005-REQ-05 | Status transitions are restricted to the documented machine; invalid transitions must be rejected. | data integrity | architecture docs |
| TD-0005-REQ-06 | Tenant isolation must be enforced at every read and write; bankers can only access their own proposals. | security docs | multi-tenant rule |
| TD-0005-REQ-07 | The service emits structured JSON logs with correlation ID propagated from the simulation/offer flow. | ADR-0014 | observability docs |
| TD-0005-REQ-08 | Sensitive customer fields and document content references must be masked in logs and DLQs. | LGPD/PII docs | security docs |
| TD-0005-REQ-09 | When a proposal is approved, an event signals the Contract Service to take over; the Proposal Service does not produce contract artifacts itself. | RF08; RF09 | architecture docs |
| TD-0005-REQ-10 | The `SubmitProposal` command must be idempotent at the Bank Adapter side; the Proposal Service may include an idempotency key. | ADR-0002 | distributed-systems requirement |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0005-01` | A banker can create a proposal from a ranked offer through the API Gateway. |
| `AC-TD-0005-02` | Document upload writes a binary to object storage and a reference row to PostgreSQL atomically. |
| `AC-TD-0005-03` | Required documents per product type are enforced before submission. |
| `AC-TD-0005-04` | `ProposalCreated`, `ProposalSubmitted`, and `ProposalStatusChanged` events are observable on Kafka. |
| `AC-TD-0005-05` | An approved proposal triggers the Contract Service handover. |
| `AC-TD-0005-06` | Status transitions outside the documented machine are rejected with a clear error. |
| `AC-TD-0005-07` | Tenant isolation tests confirm a banker cannot read another banker's proposals. |
| `AC-TD-0005-08` | PII masking is verified in logs and DLQ payloads. |

## Constraints

1. No raw documents in PostgreSQL.
2. No direct calls from Proposal Service to Customer or Banker Service databases (ADR-0005).
3. Status transitions only via service API; no direct DB writes from external services.
4. Outbox pattern is mandatory for Kafka publication.
5. Operational submission to the institution flows through RabbitMQ to the Bank Adapter, not via direct HTTP from the Proposal Service.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/proposal-service/` | New NestJS service |
| `libs/event-schemas/` | New `ProposalCreated`, `ProposalSubmitted`, `ProposalStatusChanged` types |
| `libs/command-schemas/` | New `SubmitProposal` command type |
| Bank Adapters | Add `SubmitProposal` consumer per institution |
| API Gateway | New routes for proposal lifecycle |
| Object storage (S3 or MinIO local) | Document binary storage |
| Contract Service | Consumer of `ProposalApproved` event |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Document upload and reference persistence diverge. | Orphaned documents or missing references. | Use a two-phase upload: upload binary, then commit reference within Outbox transaction; clean up orphans via a scheduled job. |
| Status machine logic spreads across services. | Inconsistent state. | Keep the machine inside Proposal Service; all transitions go through its API. |
| Partner approval webhooks miss updates. | Stuck proposals. | Bank Adapter polling fallback for institutions that do not support webhooks; document per-institution behavior. |
| PII leaks via document hash collisions or filenames. | Compliance breach. | Hash filenames, mask original names in logs. |

## Validation plan

Future implementation validation:

1. Unit tests on the state machine and validation rules.
2. Integration tests on Outbox publication for each event.
3. End-to-end tests: from ranked offer selection to `ProposalSubmitted` event observed.
4. Contract tests on `SubmitProposal` payload accepted by Bank Adapter mocks.
5. Security tests on tenant isolation and PII masking.

## Open questions

Blocking before implementation:

1. Which object storage product locally and in production (MinIO local, S3 prod, or other)?
2. What is the exact required document checklist per product type?
3. Webhook vs polling for partner status updates per institution?

Non-blocking:

1. Document expiration and re-upload policy.
2. Bulk export of proposal data for audit.
3. Versioning of submitted documents.

## Change log

- 2026-05-21: Created TD-0005 covering RF08 Proposal Service.
