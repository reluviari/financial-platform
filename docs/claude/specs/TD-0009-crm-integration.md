---
spec_id: TD-0009
title: CRM Integration Service
type: technical-design
status: draft
created: 2026-05-21
phase: 5
rf_refs:
  - RF12
decision_refs:
  - ADR-0002
  - ADR-0005
  - ADR-0008
  - ADR-0009
  - ADR-0014
related_files:
  - docs/claude/specs/TD-0005-proposal-service.md
  - docs/claude/specs/TD-0006-contract-service.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0009: CRM Integration Service

## Summary

Define the CRM Integration Service responsible for asynchronously synchronizing leads, simulations, proposals, and contracts with an external CRM tool used by the platform's commercial and operational teams.

## Problem / request

RF12 requires asynchronous CRM synchronization so the commercial team has visibility into the credit pipeline. The integration must not block the core simulation/proposal/contract flow if the CRM is slow or unavailable.

## Goals

- Consume domain events from Kafka and translate them into CRM operations.
- Dispatch operational sync commands via RabbitMQ with retry and DLQ.
- Maintain a small mapping table between platform entities and CRM record identifiers.
- Expose CRM sync status per entity for operational debugging.

## Non-goals

- This service does not modify domain entities.
- This service does not implement CRM-side business logic; it only synchronizes data.
- This service does not own customer or banker entities; it consumes events from authoritative services.
- This service does not implement bi-directional sync from CRM back to the platform in MVP.

## Service responsibilities

Owns: event-to-CRM-mapping table, sync attempt history, last-known CRM state per entity.

Consumes:
- `BankerCreated`, `CustomerCreated` (Kafka): create CRM contact.
- `CreditSimulationCreated`, `OfferReceived` (Kafka): update CRM opportunity.
- `ProposalCreated`, `ProposalSubmitted`, `ProposalStatusChanged` (Kafka): update opportunity stage.
- `ContractCreated`, `ContractSigned`, `ContractStatusChanged` (Kafka): close opportunity.

Emits:
- `SyncCRM` (RabbitMQ): operational command per CRM operation, with retry and DLQ.
- `CRMSyncFailed` (Kafka): when DLQ is reached, for operational alerting.

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0009-REQ-01 | The service consumes Kafka domain events and produces CRM sync operations asynchronously. | RF12 | architecture docs |
| TD-0009-REQ-02 | CRM sync commands flow through RabbitMQ with retry and DLQ semantics. | ADR-0002 | architecture docs |
| TD-0009-REQ-03 | A CRM failure must never block or alter the core simulation, proposal, or contract flow. | RF12 | resilience docs |
| TD-0009-REQ-04 | Mapping between platform entities and CRM identifiers persists in PostgreSQL for operational debugging. | RF12 | architecture docs |
| TD-0009-REQ-05 | Sync attempts are logged with structured JSON, correlation ID, and outcome. | ADR-0014 | observability docs |
| TD-0009-REQ-06 | PII fields (name, document, phone) are required for CRM but must be masked in logs, traces, and DLQs. | LGPD/PII docs | security docs |
| TD-0009-REQ-07 | The CRM provider is isolated behind an adapter allowing swap of providers (HubSpot, Salesforce, RD Station, or other). | architecture docs | partner isolation pattern |
| TD-0009-REQ-08 | Tenant context (banker id) flows in CRM payloads when applicable so reporting respects multi-tenancy. | security docs | multi-tenant rule |
| TD-0009-REQ-09 | DLQ depth and CRM error rate must be exposed as Prometheus metrics. | ADR-0014 | observability docs |
| TD-0009-REQ-10 | When DLQ is reached, an event is emitted so operational alerting can route to on-call. | RF12; SRE docs | resilience docs |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0009-01` | A new banker, customer, simulation, proposal, or contract triggers an asynchronous CRM sync command. |
| `AC-TD-0009-02` | A CRM outage causes retries and eventual DLQ routing without affecting the core flow. |
| `AC-TD-0009-03` | Mapping table reflects the last known CRM identifier per entity. |
| `AC-TD-0009-04` | PII masking verified in logs and DLQ payloads. |
| `AC-TD-0009-05` | Prometheus metrics expose DLQ depth and CRM error rate. |
| `AC-TD-0009-06` | `CRMSyncFailed` event is emitted when DLQ is reached. |
| `AC-TD-0009-07` | Adapter swap is possible via configuration without changing service domain code. |

## Constraints

1. Asynchronous only; no synchronous coupling to core flow.
2. CRM provider isolated behind an adapter.
3. PII masking mandatory in logs and DLQs.
4. RabbitMQ retry and DLQ policies must be configured before go-live.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/crm-service/` | New NestJS service |
| `apps/crm-adapter-<provider>/` | Provider-specific adapter (HubSpot, Salesforce, RD Station, or other) |
| `libs/event-schemas/` | New `CRMSyncFailed` event type |
| `libs/command-schemas/` | New `SyncCRM` command type |
| RabbitMQ | New queue and DLQ for CRM sync |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| CRM downtime causes message storm. | Resource exhaustion. | Exponential backoff retries; circuit breaker per adapter. |
| PII leaks in CRM payloads logged at the adapter. | Compliance breach. | Mask PII before logging; document fields per provider. |
| Out-of-order event processing creates incorrect CRM state. | Stale or wrong CRM data. | Use last-write-wins per entity with event timestamp; store last applied event timestamp in mapping table. |
| Mapping table grows unbounded. | DB bloat. | Archive old terminal-state mappings after configurable retention. |
| Sync failures hidden from operations. | Silent business impact. | Mandatory DLQ alerting and `CRMSyncFailed` event consumption by audit/ops. |

## Validation plan

Future implementation validation:

1. Unit tests on event-to-CRM-payload mapping.
2. Integration tests on RabbitMQ retry and DLQ behavior with a mocked CRM.
3. Resilience tests: simulate CRM outage and verify core flow continues unaffected.
4. Security tests on PII masking.
5. Adapter swap test using a second mock provider.

## Open questions

Blocking before implementation:

1. Which CRM provider for MVP (HubSpot, Salesforce, RD Station, or other)?
2. What CRM record types are required (contacts, deals, custom objects)?
3. Are bidirectional sync requirements expected post-MVP?

Non-blocking:

1. CRM-specific custom field mapping.
2. Bulk historical backfill from existing CRM.
3. Multiple CRM tenants per platform (for white-label).

## Change log

- 2026-05-21: Created TD-0009 covering RF12 CRM Integration Service.
