---
spec_id: TD-0008
title: SaaS Billing and Subscription Service
type: technical-design
status: approved
created: 2026-05-21
phase: 4
rf_refs:
  - RF11
decision_refs:
  - ADR-0002
  - ADR-0003
  - ADR-0005
  - ADR-0008
  - ADR-0009
  - ADR-0012
  - ADR-0014
  - ADR-0029
related_files:
  - docs/claude/specs/TD-0004-foundation-services.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0008: SaaS Billing and Subscription Service

## Summary

Define the Billing/Subscription Service responsible for managing the SaaS plan, recurring billing, payment status, and access blocking for bankers who default. This service drives the SaaS revenue stream of the platform.

## Problem / request

RF11 requires the platform to manage banker plans, monthly billing, renewal, and default tracking. Without a Billing Service, the platform cannot enforce plan-based access, charge bankers, or block defaulters.

## Goals

- Persist banker plans, subscription status, billing cycles, and invoices.
- Generate monthly invoices on schedule.
- Integrate with a payment gateway adapter.
- Track payment status (paid, pending, failed, defaulted).
- Emit events when subscription status changes so Banker Service can block or unblock access.

## Non-goals

- Billing Service does not compute commissions (TD-0007).
- Billing Service does not handle the customer-side credit contract billing (that is the institution's responsibility).
- Billing Service does not implement payment processing primitives; it integrates via a payment gateway adapter.
- Billing Service does not manage the legal terms of plans; those live in commercial documentation.

## Service responsibilities

Owns: plans, banker subscriptions, billing cycles, invoices, payment status, payment-method references (vault paths, not raw PCI data).

Consumes:
- `BankerCreated` (Kafka): create initial subscription.
- `PaymentReceived` (Kafka or webhook from payment adapter): mark invoice paid.
- Time triggers (scheduler): start a new billing cycle.

Emits:
- `SubscriptionCreated` (Kafka, Outbox-backed).
- `InvoiceIssued` (Kafka).
- `InvoicePaid` (Kafka).
- `SubscriptionDefaulted` (Kafka): triggers Banker Service to block access.
- `SubscriptionReactivated` (Kafka).
- `RequestPayment` (RabbitMQ): operational command to the payment adapter.

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0008-REQ-01 | Plans are defined with name, price, included features, and limits (for example, max active simulations per month). | RF11 | RF11 |
| TD-0008-REQ-02 | A banker subscription tracks: plan, status (active, past_due, defaulted, cancelled), current cycle, next billing date. | RF11 | architecture docs |
| TD-0008-REQ-03 | Invoices are immutable once issued; corrections happen via credit notes. | audit docs | financial requirement |
| TD-0008-REQ-04 | All financial amounts are decimal with explicit currency; no floating-point arithmetic. | data integrity | financial requirement |
| TD-0008-REQ-05 | Payment-method tokens are stored only as references in a vault; raw PAN/CVV never touch the database (PCI scope minimization). | security docs | PCI compliance |
| TD-0008-REQ-06 | The service uses Transactional Outbox for all Kafka emissions. | ADR-0003 | architecture docs |
| TD-0008-REQ-07 | A scheduled job issues invoices at the configured cadence (monthly by default) and is idempotent on (subscription, cycle). | RF11 | distributed-systems requirement |
| TD-0008-REQ-08 | Default detection runs after a configurable grace period; default emits an event consumed by Banker Service. | RF11; RF01 | architecture docs |
| TD-0008-REQ-09 | Tenant isolation: bankers can see only their own invoices. | security docs | multi-tenant rule |
| TD-0008-REQ-10 | Logs and DLQs must mask payment-method identifiers and amounts. | LGPD/PII docs | security docs |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0008-01` | Creating a banker triggers a default subscription in the Billing Service. |
| `AC-TD-0008-02` | A scheduled job issues monthly invoices idempotently. |
| `AC-TD-0008-03` | Payment confirmation transitions invoice status to paid and resets default counters. |
| `AC-TD-0008-04` | Default after grace period emits `SubscriptionDefaulted`; Banker Service blocks the banker. |
| `AC-TD-0008-05` | Reactivation after payment emits `SubscriptionReactivated`; Banker Service unblocks. |
| `AC-TD-0008-06` | Invoices are immutable; correction creates a credit note. |
| `AC-TD-0008-07` | Tenant isolation tests pass. |
| `AC-TD-0008-08` | PII and payment-method masking verified in logs and DLQs. |
| `AC-TD-0008-09` | Outbox guarantee verified by integration test. |

## Constraints

1. No raw payment data (PAN, CVV) in the database; vault references only.
2. Immutable invoices; credit notes for corrections.
3. Outbox mandatory for events.
4. Default and reactivation flows go through events; no direct writes to Banker Service database.
5. No floating-point math for money.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/billing-service/` | New NestJS service |
| `apps/payment-adapter-mock/` | Mock payment gateway adapter (MVP; ADR-0029) |
| `libs/event-schemas/` | New billing event types |
| `libs/command-schemas/` | New `RequestPayment` command |
| Banker Service | Consumer of `SubscriptionDefaulted` and `SubscriptionReactivated` |
| BI/Analytics Service | Consumer of all billing events |
| Audit Service | Consumer of all billing events |
| Notification Service | Consumer for invoice notifications |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Duplicate invoices from scheduler retries. | Banker billed twice. | Idempotency on (subscription, cycle); uniqueness constraint. |
| Payment gateway downtime. | Stuck payments. | RabbitMQ retries with exponential backoff; DLQ alerting. |
| PCI scope expansion via leaked card data. | Compliance violation. | Vault-only; lint and reject card-pattern fields in DTOs. |
| Default events fire prematurely. | Wrongful banker blocking. | Configurable grace period; manual override path documented. |
| Plan changes retroactively alter historical invoices. | Audit and trust breach. | Snapshot plan parameters on each invoice. |

## Validation plan

Future implementation validation:

1. Unit tests on plan rules and grace period logic.
2. Integration tests on scheduled invoice issuance idempotency.
3. End-to-end tests from invoice issuance to payment confirmation.
4. Default and reactivation tests with Banker Service consumer.
5. Security tests on tenant isolation, PII masking, and PCI scope minimization.

## Resolved decisions (2026-05-26)

| Topic | Decision | ADR |
| --- | --- | --- |
| Payment gateway | `payment-adapter-mock` for local walking skeleton | ADR-0029 |
| Currency | BRL only in MVP | ADR-0029 |
| Billing cadence | Monthly invoices | ADR-0029 |
| Grace period | 7 days after due date before `SubscriptionDefaulted` | ADR-0029 |
| Plans | Align with ADR-0023 tiers: free, basic, premium (Banker Service) | ADR-0023, ADR-0029 |

## Open questions

Non-blocking:

1. Discount and coupon support.
2. Annual prepay options.
3. Pro-rated upgrades and downgrades mid-cycle.
4. Production payment gateway selection (Asaas, Iugu, Stripe, Pagar.me).

## Change log

- 2026-05-21: Created TD-0008 covering RF11 SaaS Billing and Subscription Service.
- 2026-05-26: Approved after P4-Q3–Q5 resolution (ADR-0029); mock payment adapter, BRL, 7-day grace.
