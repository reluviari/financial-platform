# Testing Strategy

## Status

Automated tests and CI are present in the Nx workspace. `package.json`, `nx.json`, app/library project configs, and `.github/workflows/ci.yml` define format, lint, test, build, and affected-project validation. Some end-to-end and integration coverage is still phase-dependent; verify exact targets before claiming a flow is fully covered.

## Current validation

Repository-evidenced validation includes:

| Category | Command / evidence |
| --- | --- |
| Formatting | `npm run format:check` / `npx nx format:check` |
| Lint | `npm run lint` / `nx run-many -t lint` |
| Unit/component tests | `npm run test` / `nx run-many -t test` |
| Build | `npm run build` / `nx run-many -t build` |
| CI affected checks | `.github/workflows/ci.yml` runs Nx affected format, lint, test with coverage, and build |
| Docker image build | `.github/workflows/docker-build.yml` builds changed app images without pushing |

For documentation-only changes, validation may still be limited to inspection, layout checks, and traceability review.

## Future testing expectations

Implementation should continue expanding executable coverage for:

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
