---
spec_id: TD-0012
title: Open Finance Consent and Customer Profile Enrichment
type: technical-design
status: draft
created: 2026-05-21
phase: 6
rf_refs: []
decision_refs:
  - ADR-0002
  - ADR-0003
  - ADR-0005
  - ADR-0008
  - ADR-0009
  - ADR-0010
  - ADR-0014
related_files:
  - docs/claude/specs/TD-0004-foundation-services.md
  - docs/claude/specs/credit-offer-orchestration-technical-design.md
  - docs/inicial/04-requisitos-funcionais.md
  - docs/inicial/07-adicional.md
---

# TD-0012: Open Finance Consent and Customer Profile Enrichment

## Summary

Define the Open Finance Consent Service and the Customer Profile Service that together enable consent-driven enrichment of customer credit profiles using Open Finance shared data, in compliance with LGPD and Brazilian Open Finance regulation.

## Problem / request

The product roadmap places Open Finance as Phase 6: enriching the credit profile of customers with shared bank data to improve approval rates and rate personalization. This requires explicit, auditable customer consent and a separation between consent state (transactional) and enriched profile data (high-volume, semi-structured).

## Goals

- Capture, store, and revoke explicit customer consent for Open Finance data sharing.
- Integrate with the Open Finance ecosystem to fetch shared data when consent is active.
- Persist enriched customer profile data separately from the core Customer entity.
- Expose enriched profile to authorized services (Credit Simulation, Offer Orchestrator) when consent permits.
- Emit auditable events for every consent and data access action.

## Non-goals

- This spec does not implement the Open Finance regulatory certification process; it assumes the platform is or will be a regulated participant.
- This spec does not implement specific bank data parsers beyond a normalization adapter pattern.
- This spec does not change the core Customer entity (TD-0004); enriched data lives in a separate service.
- This spec does not authorize use of Open Finance data without consent under any circumstance.

## Two-service split

### Open Finance Consent Service

Owns: consent records (customer, scope, purpose, granted timestamp, expiry, revoked timestamp), consent state machine.

Persistence: PostgreSQL (ACID-sensitive, audit-critical).

Emits:
- `ConsentGranted` (Kafka, Outbox-backed).
- `ConsentRevoked` (Kafka, Outbox-backed).
- `ConsentExpired` (Kafka).

### Customer Profile Service

Owns: enriched profile data (income estimates, account aggregates, asset summaries) sourced from Open Finance.

Persistence: DynamoDB (semi-structured, high-volume, flexible schema per data source).

Emits:
- `ProfileEnriched` (Kafka): enriched data refreshed.
- `ProfileExpired` (Kafka): consent expired and data must no longer be used.

## Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| TD-0012-REQ-01 | A consent record is the single source of truth for whether Open Finance data may be used for a given customer. | LGPD; Open Finance regulation |
| TD-0012-REQ-02 | Consent is per-customer and per-scope (for example, accounts, investments, credit), with explicit purpose and expiry. | regulation |
| TD-0012-REQ-03 | Consent capture, revocation, and expiry trigger Kafka events through Outbox. | ADR-0003 |
| TD-0012-REQ-04 | Enriched profile data must not be readable by any service without active consent verification. | LGPD; security docs |
| TD-0012-REQ-05 | Enriched profile data persists in DynamoDB; raw payloads from partner sources are normalized before persistence. | ADR-0010 |
| TD-0012-REQ-06 | Tenant isolation: only authorized services with the correct scope and purpose may access enriched data. | security docs |
| TD-0012-REQ-07 | Every read of enriched data is logged as an auditable access event consumed by the Audit Service. | LGPD; audit docs |
| TD-0012-REQ-08 | When consent is revoked or expired, enriched data must be marked as unusable and excluded from any new credit decisions; soft delete with audit, not hard delete. | LGPD |
| TD-0012-REQ-09 | PII and financial fields in enriched profile must be encrypted at rest and masked in logs and DLQs. | LGPD; security docs |
| TD-0012-REQ-10 | The Open Finance partner integration is isolated behind an adapter to allow swap of data providers and to keep regulatory certification surface contained. | architecture docs |
| TD-0012-REQ-11 | Credit Simulation and Offer Orchestrator may include enriched data in offer requests only after verifying active consent through the Open Finance Consent Service. | RF06; LGPD |
| TD-0012-REQ-12 | Consent and enrichment events expose Prometheus metrics for grant rate, revoke rate, enrichment freshness, and stale-profile rate. | ADR-0014 |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0012-01` | A customer can grant, revoke, and view consent state through the platform; events are emitted for each transition. |
| `AC-TD-0012-02` | Enrichment occurs only after active consent verification. |
| `AC-TD-0012-03` | Revocation immediately blocks further use of enriched data; existing data is soft-deleted with audit. |
| `AC-TD-0012-04` | Every enriched-data read is logged with consent reference, purpose, requester service, and correlation ID. |
| `AC-TD-0012-05` | Enriched data is encrypted at rest and masked in logs and DLQs. |
| `AC-TD-0012-06` | Adapter swap to a different Open Finance provider is possible without changing service domain code. |
| `AC-TD-0012-07` | Outbox guarantee verified for consent events. |
| `AC-TD-0012-08` | Prometheus metrics expose grant rate, revoke rate, freshness, and stale-profile rate. |

## Constraints

1. No use of enriched data without active consent.
2. Consent state in PostgreSQL (ACID).
3. Enriched data in DynamoDB (semi-structured, encrypted).
4. Adapter isolation per Open Finance data provider.
5. Soft delete and audit for revoked or expired consent; never hard delete without retention compliance review.
6. Outbox for consent events.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/open-finance-consent-service/` | New NestJS service |
| `apps/customer-profile-service/` | New NestJS service |
| `apps/open-finance-adapter-<provider>/` | New adapter for Open Finance data provider |
| `libs/event-schemas/` | Consent and enrichment events |
| Audit Service | Consumer of consent events and enriched-data access logs |
| Credit Simulation, Offer Orchestrator | Consult consent before enrichment |
| DynamoDB | New tables for enriched profile data |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Enriched data used after consent revocation. | LGPD violation. | Mandatory consent verification at every read; cache invalidation on revoke event. |
| Raw partner payloads leak into core services. | Coupling and compliance risk. | Adapter isolation; normalize before persistence. |
| Audit gaps for data access. | Regulatory finding. | Mandatory access logging; Audit Service consumes and persists. |
| Encryption keys mishandled. | Data exposure. | Use managed KMS; document key rotation policy. |
| Consent expiry not enforced. | Stale data used. | Scheduled job emits `ConsentExpired`; consumers invalidate cached profile. |

## Validation plan

Future implementation validation:

1. Unit tests on consent state machine and read-time consent verification.
2. Integration tests on Outbox publication for consent events.
3. End-to-end tests covering grant → enrich → use → revoke → block.
4. Security tests on encryption at rest, PII masking, and unauthorized access blocking.
5. Audit log completeness tests.
6. Adapter swap test.

## Open questions

Blocking before implementation:

1. Is the platform a direct Open Finance participant or does it integrate via an aggregator (Belvo, Pluggy, Klavi, or other)?
2. What scopes and purposes are allowed at MVP launch?
3. Which KMS product manages encryption keys for enriched profile data?
4. What is the consent expiry window and how is renewal communicated to the customer?

Non-blocking:

1. Specific data field catalog per partner.
2. ML-driven credit scoring on enriched data.
3. Reciprocal data sharing with partners.

## Change log

- 2026-05-21: Created TD-0012 covering Open Finance Consent and Customer Profile Enrichment as Phase 6.
