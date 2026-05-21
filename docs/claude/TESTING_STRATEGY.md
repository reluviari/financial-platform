# Testing Strategy

## Status

No automated test suite exists yet because this repository currently contains planning documentation only.

## Current validation

For documentation-only changes, validation is limited to:

- inspecting changed files;
- checking that generated Claude Workflow Kit files live under `.claude/` and `docs/claude/`;
- confirming no commands, URLs, infrastructure, or stack choices were invented;
- confirming source document and briefing traceability is preserved;
- checking that RF01-RF14 traceability is preserved where practical.

## Future testing expectations

Once application code exists, define executable commands for:

| Category | Required when stack exists |
| --- | --- |
| Unit tests | Domain logic, use cases, ranking, commission rules, product eligibility, authz checks. |
| Integration tests | Database persistence, outbox publication, adapters, queues, event consumers, billing/commission flows. |
| Contract tests | Bank Adapter payloads, partner API boundaries, event schemas, internal APIs, CRM/SMS/BI boundaries. |
| End-to-end tests | Simulation to offers, proposal creation, contract completion, commission side effects, SaaS billing visibility. |
| Security tests | Tenant isolation, scopes, PII masking, encryption expectations, consent enforcement, audit events. |
| Performance tests | API p95, API latency under 200ms where applicable, offer display around 2 seconds, timeout behavior. |
| Resilience tests | RabbitMQ retry/DLQ, Kafka consumer behavior, partner timeout and partial results, asynchronous support-service failures. |
| Observability tests | Correlation ID propagation across HTTP, services, queues, Kafka events, logs, and traces. |

## Coverage and quality targets

- Test coverage above 80% once code exists.
- 99.9% availability target for production design.
- Correlation ID coverage across service, queue, event, and log boundaries.
- Bank integration error rate and P95 latency should become monitored technology KPIs once implementation exists.

## Stop conditions

Stop and clarify before claiming validation if:

- no executable command exists for the claimed check;
- tests require invented stack assumptions;
- a check would hit production or external partners without explicit approval;
- validation cannot exercise tenancy, consent, audit, encryption, or PII masking for security-sensitive flows;
- validation assumes all bankers can access all products despite the eligibility rule from the briefing.
