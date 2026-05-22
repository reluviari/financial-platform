---
spec_id: TD-0010
title: Notification Service — SMS and WhatsApp
type: technical-design
status: draft
created: 2026-05-21
phase: 5
rf_refs:
  - RF13
decision_refs:
  - ADR-0002
  - ADR-0008
  - ADR-0010
  - ADR-0014
  - ADR-0019
  - ADR-0021
related_files:
  - docs/claude/specs/TD-0006-contract-service.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0010: Notification Service — SMS and WhatsApp

## Summary

Define the Notification Service responsible for delivering SMS and WhatsApp messages to bankers, internal teams, and (in later iterations) customers when critical platform events occur. The service maintains a delivery history for operational reconciliation and audit purposes.

## Problem / request

RF13 originally required SMS notifications. The user feature mapping (2026-05-21) added WhatsApp as a second channel (ADR-0019). Notification dispatch must be asynchronous, retryable, and never block the core credit flow if a provider is slow or unavailable.

## Goals

- Dispatch SMS and WhatsApp messages via per-channel adapters.
- Persist delivery history in DynamoDB (ADR-0021) for high-volume append-only access patterns.
- Support template-based messages with parameter substitution.
- Track delivery status (queued, sent, delivered, failed).
- Expose Prometheus metrics for delivery rate and failure rate.

## Non-goals

- This service does not own the channel selection logic; the consuming service or recipient preference indicates the channel.
- This service does not implement opt-in/opt-out workflow logic in MVP, though it must respect a do-not-contact flag if exposed by Customer Service or Banker Service.
- This service does not implement email or push notifications in MVP.
- This service does not store full PII history beyond business retention windows; long-term archival is a future operational decision.

## Service responsibilities

Owns: notification delivery records (DynamoDB), template registry (PostgreSQL), per-channel provider configuration.

Consumes:
- `Notify` (RabbitMQ): operational command from any service requesting a notification, including channel preference, recipient reference, template id, and parameters.
- Domain events of business interest (for example, `ContractSigned`, `SubscriptionDefaulted`, `InvoicePaid`) when configured to drive notifications directly.

Emits:
- `NotificationSent` (Kafka): for audit and BI.
- `NotificationFailed` (Kafka): for operational alerting after retries are exhausted.

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0010-REQ-01 | The service supports two channels: SMS and WhatsApp, each behind its own provider adapter. | RF13; ADR-0019 | user feature mapping |
| TD-0010-REQ-02 | `Notify` commands flow through RabbitMQ with retry and DLQ. | ADR-0002 | architecture docs |
| TD-0010-REQ-03 | Delivery history persists in DynamoDB partitioned by recipient or correlation id. | ADR-0021 | high-volume requirement |
| TD-0010-REQ-04 | Templates are versioned and stored in PostgreSQL; sent records reference the template version. | RF13; audit docs | reproducibility |
| TD-0010-REQ-05 | Provider credentials are environment-variable injected; raw credentials are never persisted. | security docs | ADR-0015 |
| TD-0010-REQ-06 | PII (phone number, message content with names or financial values) must be masked in logs and DLQs and may be hashed in DynamoDB beyond a retention window. | LGPD/PII docs | security docs |
| TD-0010-REQ-07 | A failure at the SMS or WhatsApp provider must never block the core credit flow. | RF13 | resilience docs |
| TD-0010-REQ-08 | Prometheus metrics must expose delivery rate, failure rate, retry count, and per-channel latency. | ADR-0014 | observability docs |
| TD-0010-REQ-09 | Do-not-contact flags from Banker or Customer services (when available) must be respected before dispatch. | LGPD docs | consent requirement |
| TD-0010-REQ-10 | The service emits `NotificationFailed` when DLQ is reached for operational alerting. | RF13 | resilience docs |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0010-01` | A `Notify` command for SMS or WhatsApp is dispatched and delivery status is recorded in DynamoDB. |
| `AC-TD-0010-02` | Provider outage causes retries and DLQ routing without affecting core flow. |
| `AC-TD-0010-03` | Templates are versioned; sent records include the template version. |
| `AC-TD-0010-04` | Do-not-contact flag prevents dispatch and records the skip reason. |
| `AC-TD-0010-05` | Prometheus metrics expose delivery rate, failure rate, and per-channel latency. |
| `AC-TD-0010-06` | PII masking is verified in logs and DLQs. |
| `AC-TD-0010-07` | Provider adapter swap is possible without changing service domain code. |
| `AC-TD-0010-08` | `NotificationSent` and `NotificationFailed` events are observable on Kafka. |

## Constraints

1. Asynchronous only.
2. Per-channel adapter isolation.
3. PII masking mandatory.
4. DynamoDB for delivery history; no PostgreSQL primary store for sent records.
5. RabbitMQ retry/DLQ mandatory.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/notification-service/` | New NestJS service |
| `apps/sms-adapter-<provider>/` | SMS provider adapter (Twilio, Zenvia, or other) |
| `apps/whatsapp-adapter-<provider>/` | WhatsApp Business API adapter |
| `libs/event-schemas/` | `NotificationSent`, `NotificationFailed` |
| `libs/command-schemas/` | `Notify` command |
| DynamoDB | New table for delivery records |
| Audit Service | Consumer of notification events |
| BI/Analytics Service | Consumer for delivery metrics |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Provider rate limits cause throttling. | Notifications delayed. | Per-channel rate limiter; use multiple providers if SLAs require. |
| PII (phone, message body) leaks in logs. | Compliance breach. | Mask phone numbers; redact message body in logs. |
| WhatsApp template approval rejected. | Notifications cannot be sent on that template. | Maintain fallback SMS templates; document template approval workflow. |
| DynamoDB cost grows with retention. | Operational expense. | Apply TTL on records older than the operational retention window; archive aggregates. |
| Bypass of do-not-contact flag. | LGPD violation. | Pre-dispatch check is mandatory; reject `Notify` commands without checked flag. |

## Validation plan

Future implementation validation:

1. Unit tests on template versioning and parameter substitution.
2. Integration tests on RabbitMQ retry and DLQ with mocked providers.
3. Resilience tests: simulate provider outage and verify core flow unaffected.
4. Security tests on PII masking and do-not-contact enforcement.
5. Channel adapter swap test.
6. Prometheus metrics validation.

## Open questions

Blocking before implementation:

1. Which SMS provider for MVP (Twilio, Zenvia, or other)?
2. Which WhatsApp Business API provider (Meta direct, Twilio, Zenvia, or other)?
3. What is the template registry seed for MVP (which messages, in which languages)?
4. What is the DynamoDB retention window for delivery records?

Non-blocking:

1. Email and push channel addition.
2. Localization beyond pt-BR.
3. Delivery receipt parsing for advanced status (read receipts).

## Change log

- 2026-05-21: Created TD-0010 covering RF13 with SMS and WhatsApp channels per ADR-0019, DynamoDB persistence per ADR-0021.
