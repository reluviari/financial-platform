---
spec_id: TD-0007
title: Commission Engine
type: technical-design
status: approved
created: 2026-05-21
phase: 4
rf_refs:
  - RF10
decision_refs:
  - ADR-0002
  - ADR-0003
  - ADR-0005
  - ADR-0008
  - ADR-0009
  - ADR-0012
  - ADR-0014
  - ADR-0030
related_files:
  - docs/claude/specs/TD-0006-contract-service.md
  - docs/claude/specs/TD-0004-foundation-services.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0007: Commission Engine

## Summary

Define the Commission Service responsible for calculating banker commissions per signed contract, maintaining the commission ledger, and exposing extracts for banker visibility and operational reconciliation.

## Problem / request

RF10 requires automatic commission calculation per contract, with per-product and per-institution rules, and a banker-facing extract showing pending and paid amounts. Commission is a regulated and audited financial flow that requires reproducibility, immutability of computed amounts, and a clear separation from contract and billing logic.

## Goals

- Compute commission amounts deterministically when a contract is signed.
- Maintain a commission ledger with status (pending, scheduled, paid, reverted).
- Expose extract APIs for bankers and operations.
- Emit events for downstream BI and audit consumers.
- Support reversal flows when a contract enters distrato or is cancelled.

## Non-goals

- Commission Service does not pay bankers; it reconciles and exposes the ledger. Actual payouts are a future responsibility (potentially Treasury or Finance integration).
- Commission Service does not own product commission rules; rules are defined in Product Catalog (TD-0004) and partner agreements in Institution Service.
- Commission Service does not process distrato itself; it consumes contract status events.
- **MVP walking skeleton:** no `CommissionReverted` / distrato handling (deferred per ADR-0030).
- **MVP walking skeleton:** no platform fee or tax deductions on accrued amounts (gross commission only).

## Service responsibilities

Owns: commission ledger entries, status, applied rule snapshot, calculation timestamp, contract reference.

Consumes:
- `ContractSigned` (Kafka): triggers commission accrual (MVP walking skeleton).
- `ContractStatusChanged` with status `CANCELLED` (Kafka): triggers reversal — **deferred** post-MVP (ADR-0030).
- `ProductUpdated` (Kafka): may invalidate cached rules but does not retroactively recompute existing entries.

Emits:
- `CommissionAccrued` (Kafka, Outbox-backed).
- `CommissionReverted` (Kafka, Outbox-backed).
- `CommissionStatusChanged` (Kafka).

## Calculation model

Commission entries store a snapshot of the rule applied at calculation time so future rule changes do not retroactively alter historical commissions:

```
ContractSigned event
  → fetch banker, product, institution, contract value
  → resolve rule (banker override > product+institution agreement > product default)
  → compute commission amount + components (base, bonus, deductions)
  → persist immutable ledger entry with status=PENDING
  → publish CommissionAccrued
```

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0007-REQ-01 | Commission entries persist in PostgreSQL with full ACID guarantees. | RF10; ADR-0009 | architecture docs |
| TD-0007-REQ-02 | Each entry stores a snapshot of the applied rule (rate, bonus, deductions, source) at the moment of calculation. | RF10; audit docs | reproducibility requirement |
| TD-0007-REQ-03 | Calculation is triggered by `ContractSigned` and is idempotent on contract id. | RF10 | distributed-systems requirement |
| TD-0007-REQ-04 | Reversal entries are created (not deletions) when a contract is cancelled; original entry remains for audit. | audit docs | data integrity |
| TD-0007-REQ-05 | Outbox is mandatory for all Kafka emissions. | ADR-0003 | architecture docs |
| TD-0007-REQ-06 | Commission rules are resolved from Banker Service (overrides), Institution Service (agreements), and Product Catalog (defaults) in that priority order. | RF10 | TD-0004 |
| TD-0007-REQ-07 | A banker can view their own pending and paid commission extract; tenant isolation enforced. | RF10 | security docs |
| TD-0007-REQ-08 | All financial amounts are stored as decimal (NUMERIC) with explicit currency; no floating-point arithmetic. | data integrity | financial requirement |
| TD-0007-REQ-09 | Commission amounts must be reproducible: a deterministic recomputation from the stored snapshot must yield the same result. | RF10; audit docs | reproducibility |
| TD-0007-REQ-10 | Logs and DLQs must mask banker identity and commission values when exported outside operational scope. | LGPD/PII docs | security docs |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0007-01` | A signed contract triggers a commission entry idempotently. |
| `AC-TD-0007-02` | The applied rule snapshot is persisted alongside the entry. |
| `AC-TD-0007-03` | Cancelling a contract creates a reversal entry without modifying the original. *(Deferred post-MVP; not required for Phase 4 walking skeleton.)* |
| `AC-TD-0007-04` | A banker can list their commission entries by date range and status, with tenant isolation enforced. |
| `AC-TD-0007-05` | All amounts are decimal with explicit currency; arithmetic precision tests pass. |
| `AC-TD-0007-06` | `CommissionAccrued`, `CommissionReverted`, and `CommissionStatusChanged` events are observable on Kafka. |
| `AC-TD-0007-07` | Outbox guarantee is verified by integration test. |
| `AC-TD-0007-08` | Reproducibility test: recomputing from snapshot yields the same amount. |

## Constraints

1. No floating-point math for money.
2. Immutable ledger; corrections happen via reversal + new entry.
3. Outbox mandatory for events.
4. Commission Service does not initiate payouts.
5. Rule resolution must use the banker, institution, and product services; no rule data may live primarily in Commission Service.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/commission-service/` | New NestJS service |
| `libs/event-schemas/` | Commission events |
| Banker Service, Institution Service, Product Catalog | Provide rule resolution endpoints |
| BI/Analytics Service | Consumer for commission events |
| Audit Service | Consumer for commission events |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Floating-point arithmetic introduces rounding errors. | Wrong banker payouts and audit failures. | Use NUMERIC/decimal types end-to-end; unit-test edge cases. |
| Rule changes retroactively alter historical commissions. | Audit and trust breach. | Snapshot the rule at calculation time; never recompute historical entries from current rules. |
| Reversal logic deletes original entries. | Loss of audit. | Append-only ledger; reversal creates a new opposite entry. |
| Commission events emitted before contract is fully active. | Premature accrual. | Trigger on `ContractSigned`, not `ContractCreated`. |
| PII or commission values leak via logs. | Compliance breach. | Mask banker identity and amounts in logs; redact in DLQs. |

## Validation plan

Future implementation validation:

1. Unit tests on rule resolution priority order and calculation correctness.
2. Integration tests on Outbox publication.
3. End-to-end tests from `ContractSigned` to `CommissionAccrued` event.
4. Reversal tests on cancelled contract.
5. Reproducibility tests on snapshot recomputation.
6. Security tests on tenant isolation.

## Resolved decisions (2026-05-26)

| Topic | Decision | ADR |
| --- | --- | --- |
| Rule precedence | Banker override → institution agreement → product default | ADR-0030 |
| Amount basis | Gross commission; no platform fee/deductions in MVP | ADR-0030 |
| Distrato / reversal | Deferred; `CommissionReverted` not in walking skeleton | ADR-0030 |

## Open questions

Non-blocking:

1. SaaS plan effect on commission rate (e.g. premium plan bonus).
2. Currency support beyond BRL.
3. Bulk commission export format for finance teams.
4. Commission reconciliation cadence and tooling.
5. Platform fee and tax withholding policy when moving beyond skeleton.

## Change log

- 2026-05-21: Created TD-0007 covering RF10 Commission Engine.
- 2026-05-26: Approved after P4-Q6–Q8 resolution (ADR-0030); gross accrual and precedence defined; distrato deferred.
