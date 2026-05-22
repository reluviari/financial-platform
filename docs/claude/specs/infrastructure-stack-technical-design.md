---
spec_id: TD-0002
title: Infrastructure Stack and Monorepo Foundation
type: technical-design
status: draft
created: 2026-05-21
updated: 2026-05-21
decision_refs:
  - ADR-0006
  - ADR-0007
  - ADR-0008
  - ADR-0009
  - ADR-0010
  - ADR-0011
  - ADR-0012
  - ADR-0013
  - ADR-0014
  - ADR-0015
  - ADR-0016
  - ADR-0017
  - ADR-0018
related_files:
  - docs/claude/DECISIONS.md
  - docs/claude/ARCHITECTURE.md
  - docs/claude/specs/credit-offer-orchestration-technical-design.md
  - docs/inicial/03-visao-tecnica.md
  - docs/inicial/05-arquitetura-referencia.md
  - docs/inicial/07-adicional.md
---

# TD-0002: Infrastructure Stack and Monorepo Foundation

## Summary

Define the confirmed technology stack, monorepo structure, and local development environment for the B2B2C credit origination marketplace. This spec formalizes decisions for the Nx monorepo, Next.js banker frontend, NestJS microservices, PostgreSQL, DynamoDB, Redis, and Docker Compose local simulation. It replaces open infrastructure decisions in `docs/claude/DECISIONS.md` with confirmed ADRs and provides a structured foundation for all future implementation specs.

## Problem / request

The repository had documented planned architecture (event-driven microservices, Kafka, RabbitMQ, polyglot persistence) but left the runtime stack and monorepo strategy as open decisions. Without these choices, implementation specs cannot define service scaffolding, shared library boundaries, database access patterns, or local development workflows. The user confirmed the following choices on 2026-05-21: Nx monorepo, React 19 + Vite for the banker portal (based on the `reluviari/ACME-open-finance-challenge` reference stack), NestJS for backend microservices, and DynamoDB as the NoSQL store. TypeORM is adopted as the ORM for PostgreSQL-backed services, also following the reference implementation.

## Goals

- Formalize the Nx monorepo layout with `apps/` and `libs/` boundaries, following the reference repo pattern.
- Define React 19 + Vite as the banker-facing frontend app (supersedes Next.js).
- Define NestJS as the backend microservice framework.
- Confirm TypeORM as the ORM for PostgreSQL-backed NestJS services.
- Confirm PostgreSQL for ACID-sensitive financial core data.
- Confirm DynamoDB (replacing the earlier MongoDB reference) for flexible and high-volume NoSQL data.
- Confirm Redis for Offer Orchestrator temporary orchestration state.
- Define Docker Compose as the local development simulation environment with healthcheck-based startup ordering.
- Define the observability baseline (health endpoint, Prometheus metrics, structured JSON logs) for every service.
- Define GitHub Actions CI pattern with per-app path filters and pre-push hooks.
- Establish how each data store maps to the documented service groups.

## Non-goals

- This spec does not define Nx workspace configuration files or generator commands.
- This spec does not define individual service scaffolding, module structure, or domain code.
- This spec does not define Kafka topic names, RabbitMQ queue names, or event payload schemas (covered in `credit-offer-orchestration-technical-design.md`).
- This spec does not define cloud deployment topology or infrastructure-as-code beyond the Docker Compose local environment (open decision).
- This spec does not define OpenTelemetry tracing tooling or log aggregation platform (open decision).
- This spec does not change the Kafka/RabbitMQ messaging split defined in ADR-0002.
- This spec does not define API endpoint paths or request/response schemas.
- This spec does not define DynamoDB table designs or access patterns per service.

## Monorepo structure

The Nx workspace root is the repository root. The top-level layout follows the Nx convention and the `apps/`/`libs/` pattern validated by the `ACME-open-finance-challenge` reference:

```
/
├── apps/
│   ├── banker-portal/           # React 19 + Vite — banker-facing frontend
│   ├── api-gateway/             # NestJS — authentication, routing, correlation ID entry
│   ├── identity-service/        # NestJS — OAuth2/OIDC, MFA, tenant isolation
│   ├── banker-service/          # NestJS — originator profile, plans, eligibility
│   ├── institution-service/     # NestJS — partner institution management
│   ├── product-catalog-service/ # NestJS — product rules, eligibility config
│   ├── customer-service/        # NestJS — customer profile, consent references
│   ├── credit-simulation-service/  # NestJS — simulation intent, Outbox, CreditSimulationCreated
│   ├── offer-orchestrator-service/ # NestJS — parallel offer coordination, Redis state
│   ├── bank-adapter-<name>/     # NestJS — one app per financial institution
│   ├── offer-ranking-service/   # NestJS — rank by rate, commission, CET
│   ├── proposal-service/        # NestJS — proposal creation, document handling
│   ├── contract-service/        # NestJS — contract lifecycle, signing, completion
│   ├── commission-service/      # NestJS — commission calculation and tracking
│   ├── billing-service/         # NestJS — SaaS subscription, plans, renewals
│   ├── crm-service/             # NestJS — async CRM sync
│   ├── notification-service/    # NestJS — SMS and internal alerts
│   ├── bi-analytics-service/    # NestJS — BI feed exports every 30 minutes
│   ├── audit-service/           # NestJS — audit trail, compliance events
│   └── open-finance-consent-service/ # NestJS — Open Finance consent management
├── libs/
│   ├── domain-types/            # Shared TypeScript domain types and interfaces
│   ├── event-schemas/           # Kafka event payload types (CreditSimulationCreated, etc.)
│   ├── command-schemas/         # RabbitMQ command payload types (RequestBankOffer, etc.)
│   ├── auth/                    # Shared JWT validation, tenant context utilities
│   ├── correlation/             # Correlation ID propagation utilities
│   ├── logging/                 # Structured JSON logger configuration
│   └── testing/                 # Shared test utilities and fixtures
├── docker-compose.yml           # Infrastructure containers for local development
├── compose.override.yml         # Local development overrides (hot reload, debug ports)
└── nx.json / project.json files
```

## Requirements

| ID | Requirement | Source traceability |
| --- | --- | --- |
| TD-0002-REQ-01 | The Nx workspace must separate deployable applications under `apps/` from shared code under `libs/`. | ADR-0006 |
| TD-0002-REQ-02 | Each microservice must be a separate Nx app with its own `project.json` and independent build target. | ADR-0006; database-per-service rule (ADR-0005) |
| TD-0002-REQ-03 | The banker-facing frontend must be a React 19 + Vite app in `apps/banker-portal/` using React Router, React Hook Form, Recharts, and Tailwind CSS. | ADR-0007 |
| TD-0002-REQ-04 | All backend microservices must be NestJS apps using TypeORM for PostgreSQL access and `class-validator`/`class-transformer` for DTO validation. | ADR-0008; ADR-0012 |
| TD-0002-REQ-04a | All NestJS services must use TypeORM with migrations for PostgreSQL schema management. Each service owns its own migrations directory. | ADR-0012 |
| TD-0002-REQ-05 | Services that manage financial state (Identity, Proposal, Contract, Commission, Billing, Banker, Institution, Product Catalog) must connect to PostgreSQL. | ADR-0009; RF01-RF11 |
| TD-0002-REQ-06 | Flexible or high-volume NoSQL data (enriched profiles, adapter archives, audit artifacts) must use DynamoDB. | ADR-0010 |
| TD-0002-REQ-07 | The Offer Orchestrator Service must use Redis for temporary correlation state, timeout tracking, and partial offer aggregation. | ADR-0011; TD-REQ-15 from credit-offer spec |
| TD-0002-REQ-08 | The local development environment must be reproducible via Docker Compose with all infrastructure services defined. | ADR-0012 |
| TD-0002-REQ-09 | Docker Compose must include a DynamoDB Local container for DynamoDB development without AWS credentials. | ADR-0010; ADR-0012 |
| TD-0002-REQ-10 | Docker Compose must include Bank Adapter mock containers to simulate partner API responses, including configurable latency, for testing timeout and partial-result behavior. | ADR-0012; TD-REQ-08 from credit-offer spec |
| TD-0002-REQ-11 | Shared TypeScript types for Kafka events and RabbitMQ commands must live in `libs/event-schemas/` and `libs/command-schemas/` respectively. | ADR-0006; ADR-0002 |
| TD-0002-REQ-12 | Correlation ID utilities must be provided through a shared `libs/correlation/` library used by every service. | observability docs; TD-REQ-28 from credit-offer spec |
| TD-0002-REQ-13 | No service may import directly from another service's `apps/` directory; cross-service dependencies must go through `libs/` or the API layer. | ADR-0005; ADR-0006 |
| TD-0002-REQ-14 | Credentials must not be committed to Docker Compose files; environment variable references are required. A `.env.example` with all required variable names and safe placeholder values must be provided. | LGPD/security docs; ADR-0015 |
| TD-0002-REQ-15 | Every NestJS service must expose `GET /healthz` and `GET /metrics` (Prometheus format) as baseline observability endpoints. | ADR-0014; observability docs |
| TD-0002-REQ-16 | All service logs must be structured JSON with at minimum `timestamp`, `level`, `context`, `message`, and `correlationId` fields. PII fields must be redacted. | ADR-0014; LGPD/PII docs |
| TD-0002-REQ-17 | GitHub Actions CI must use separate workflow files per app/service group with `paths` filters so changes to one app do not trigger other apps' pipelines. | ADR-0013 |
| TD-0002-REQ-18 | A `.githooks/pre-push` hook must run unit and E2E tests before push and must be activated automatically via a `prepare` script in `package.json`. | ADR-0013 |
| TD-0002-REQ-19 | Frontend component tests must use Vitest + Testing Library. Frontend E2E tests must use Playwright and run manually before releases, not in CI. | ADR-0007; reference repo testing strategy |

## Persistence mapping by service

| Service group | Data store | Rationale |
| --- | --- | --- |
| Identity & Access | PostgreSQL | ACID-sensitive: users, permissions, access trails |
| Banker, Institution, Product Catalog | PostgreSQL | ACID-sensitive: commercial agreements, eligibility rules, partner credentials |
| Customer Service | PostgreSQL + DynamoDB | Core profile in PostgreSQL; enriched Open Finance data in DynamoDB |
| Credit Simulation | PostgreSQL | Outbox-backed, durable simulation records |
| Offer Orchestrator | Redis | Ephemeral correlation state, TTL-based timeout tracking, partial offer aggregation |
| Bank Adapters | DynamoDB | Adapter response archives, partner-specific raw payloads |
| Offer Ranking | Stateless / Redis cache | Ranking decisions are ephemeral; may cache ranked results short-term |
| Proposal | PostgreSQL | Durable proposal lifecycle and document references |
| Contract | PostgreSQL | Durable contract records, signing events, Outbox |
| Commission, Billing | PostgreSQL | Financial records requiring strong consistency |
| CRM, Notification | Stateless / RabbitMQ-driven | External sync commands; no local durable state beyond queue |
| BI / Analytics | DynamoDB or S3 | High-volume feed exports, flexible aggregation schemas |
| Audit & Compliance | DynamoDB | High-volume append-only event archive |
| Open Finance Consent | PostgreSQL | Consent state requires ACID and audit history |

## Docker Compose infrastructure services

The `docker-compose.yml` must define at minimum:

| Container | Image | Purpose |
| --- | --- | --- |
| `postgres` | `postgres:16` | Shared PostgreSQL host; each service uses an isolated database |
| `redis` | `redis:7-alpine` | Offer Orchestrator orchestration state |
| `dynamodb-local` | `amazon/dynamodb-local` | Local DynamoDB for NoSQL services and audit archiving |
| `kafka` | `confluentinc/cp-kafka` (Zookeeper mode, see ADR-0016) | Domain event backbone |
| `zookeeper` | `confluentinc/cp-zookeeper` | Coordination for Kafka in Zookeeper mode |
| `rabbitmq` | `rabbitmq:3-management` | Operational command queues; management UI on port 15672 |
| `bank-adapter-mock` | `wiremock/wiremock` (see ADR-0017) | Simulates partner bank APIs with fixed-delay, random-delay, fault injection, and JSON-stub configuration |

## Security and compliance requirements

These requirements from existing docs apply directly to the stack:

- The `banker-portal` Next.js app must never call microservice databases directly; all calls route through the API Gateway.
- JWT validation and tenant context enforcement must happen in the API Gateway and in each NestJS service guard; use `libs/auth/` for shared guard logic.
- PII fields (CPF, income, financial attributes) must not appear in structured logs; the `libs/logging/` library must support field redaction.
- DynamoDB tables that store enriched customer profiles must be access-controlled at the table and item level; Open Finance data requires consent verification before access.
- Credentials for PostgreSQL, DynamoDB, Redis, Kafka, and RabbitMQ must be injected via environment variables; secrets must not be committed to the repository.

## Acceptance criteria

| ID | Criterion | Validation |
| --- | --- | --- |
| `AC-TD-0002-01` | Nx workspace exists with `apps/` and `libs/` structure matching the documented layout. | Confirm directories exist once workspace is scaffolded. |
| `AC-TD-0002-02` | `apps/banker-portal/` is a React + Vite app. | `nx list --projects` shows `banker-portal` of type `vite` or `react`. |
| `AC-TD-0002-03` | All other apps under `apps/` are NestJS apps. | `nx list --projects` confirms framework per app. |
| `AC-TD-0002-04` | `libs/event-schemas/`, `libs/command-schemas/`, `libs/auth/`, `libs/correlation/`, `libs/logging/` exist with typed exports. | Confirm lib directories and index exports exist. |
| `AC-TD-0002-05` | No `apps/` directory imports directly from another `apps/` directory (cross-service coupling). | Nx lint boundary rules or `nx graph` confirm no violations. |
| `AC-TD-0002-06` | `docker-compose.yml` exists and defines PostgreSQL, Redis, DynamoDB Local, Kafka, RabbitMQ, and bank-adapter-mock containers. | File review and `docker compose config` validation. |
| `AC-TD-0002-07` | `docker compose up` starts all infrastructure containers without errors on a clean machine. | Manual smoke test on fresh clone. |
| `AC-TD-0002-08` | DynamoDB Local is reachable at `http://localhost:8000` from the host and from other containers. | `aws dynamodb list-tables --endpoint-url http://localhost:8000` returns successfully. |
| `AC-TD-0002-09` | No credentials are committed to `docker-compose.yml`; all secrets use `${ENV_VAR}` references. | File review confirms no hardcoded secrets. |
| `AC-TD-0002-10` | Bank adapter mock container responds to configured routes including a slow-response route (min 3 seconds) for timeout behavior testing. | `curl` against mock endpoint returns configured latency response. |
| `AC-TD-0002-11` | Every NestJS service exposes `/healthz` returning 200 and `/metrics` in Prometheus text format. | `curl http://localhost:<port>/healthz` and `curl http://localhost:<port>/metrics` succeed. |
| `AC-TD-0002-12` | All service logs are structured JSON and include `correlationId`. PII fields do not appear unmasked. | Log output inspection after a sample request. |
| `AC-TD-0002-13` | A `.githooks/pre-push` hook exists and is activated by `npm install`. | `cat .githooks/pre-push` exists; `npm install` registers the hook via `prepare`. |
| `AC-TD-0002-14` | TypeORM migrations run without errors for at least one service on a clean PostgreSQL database. | `typeorm migration:run` exits 0 for the target service. |

## Constraints

1. This spec covers scaffolding and infrastructure decisions only. Domain logic, event schemas, API endpoint paths, and service business rules are defined in separate specs.
2. Nx workspace configuration files (`nx.json`, `project.json` per app) are not authored in this spec but must comply with the layout defined here.
3. DynamoDB replaces MongoDB in all prior documentation references. MongoDB must not be introduced without a new ADR.
4. The Kafka/RabbitMQ messaging split from ADR-0002 is preserved unchanged.
5. Bank Adapter apps must not share code outside `libs/`; each adapter is independently deployable.
6. Credentials and secrets must follow the environment variable injection pattern defined in ADR-0012.

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Nx boundary rules not enforced from day one. | Cross-app imports create coupling that is hard to untangle later. | Add Nx module boundary lint rules during workspace scaffolding, before writing business logic. |
| DynamoDB Local behaves differently from AWS DynamoDB in edge cases. | Integration tests pass locally but fail in production. | Use the official `amazon/dynamodb-local` image and test with realistic table designs; document known local/cloud divergences. |
| Docker Compose startup order causes race conditions for Kafka-dependent services. | Services fail to connect on cold start. | Use `healthcheck` and `depends_on: condition: service_healthy` for Kafka, RabbitMQ, and PostgreSQL in Compose. |
| Shared `libs/` grows into a mini-monolith with too many concerns. | Changes to shared code break unrelated services. | Keep each lib focused on a single concern (auth, correlation, logging, event schemas). Review lib additions in code review. |
| Bank adapter mock does not cover all error and latency scenarios. | Timeout and partial-result behavior is not tested locally. | Configure WireMock stubs for: fast response, slow response (above timeout threshold), timeout/no response, HTTP 500, and partial offer response. |
| PostgreSQL shared container causes dev environment conflicts between services. | Schema migrations from one service affect another. | Use one database per service on the shared PostgreSQL container (e.g. `db_simulation`, `db_contract`). |

## Validation plan

Current validation is documentation-only; no executable project commands exist yet.

### Spec validation now

1. Review this spec against `docs/claude/DECISIONS.md` ADR-0006 through ADR-0012.
2. Confirm the monorepo structure lists all approximately 18 services documented in `docs/inicial/05-arquitetura-referencia.md` and `docs/inicial/06-diagrama-textual.md`.
3. Confirm the persistence mapping table is consistent with `docs/claude/ARCHITECTURE.md`.
4. Confirm no credentials, cloud provider specifics, endpoint paths, or domain schemas are invented.
5. Confirm DynamoDB replaces MongoDB in all references within this spec.

### Future implementation validation

When code exists, validation should include:

1. Nx boundary lint rule confirms no `apps/` to `apps/` imports.
2. `docker compose up` completes successfully on a fresh clone.
3. Each infrastructure container passes its healthcheck.
4. DynamoDB Local is reachable at the expected port.
5. Bank adapter mock responds with configured fast, slow, and error scenarios.
6. At least one NestJS service connects to PostgreSQL and runs a migration successfully.
7. At least one NestJS service connects to DynamoDB Local and creates a table.
8. Offer Orchestrator Service connects to Redis and writes/reads a TTL-keyed correlation entry.

## Open questions

All previously blocking infrastructure questions are now resolved:

1. ~~Kafka mode for local development~~ — Resolved: Zookeeper mode (ADR-0016).
2. ~~Bank Adapter mock tool~~ — Resolved: WireMock (ADR-0017).
3. ~~Initial product vertical and microservices to scaffold~~ — Resolved: Vehicle financing as the first vertical (ADR-0018). Detailed walking-skeleton scope is defined in `docs/claude/specs/walking-skeleton-vehicle-financing.md`.

Non-blocking until later:

1. Exact DynamoDB table design and access patterns per service.
2. Nx executor and CI target configuration details.
3. Cloud deployment topology for production backend (frontend: Vercel confirmed via reference repo).
4. OpenTelemetry tracing collector and log aggregation platform.
5. Event schema format and compatibility policy (Avro, JSON Schema, or Protobuf) for Kafka topics.
6. Exact retry backoff, DLQ retention, and alert thresholds per service.
7. Concrete partner institution names for vehicle financing Bank Adapter mocks.

## Change log

- 2026-05-21: Closed remaining open questions. Resolved: Kafka in Zookeeper mode (ADR-0016), WireMock for Bank Adapter mocks (ADR-0017), vehicle financing as first vertical (ADR-0018). Walking-skeleton scope split into a dedicated spec.
- 2026-05-21: Updated frontend stack from Next.js to React 19 + Vite based on `reluviari/ACME-open-finance-challenge` reference. Added TypeORM as confirmed ORM. Added observability baseline, GitHub Actions CI pattern, and pre-push hook requirements. Added ADR-0012 through ADR-0015 to decision refs. Closed TypeORM vs Prisma open question.
- 2026-05-21: Created initial infrastructure stack and monorepo foundation spec. Confirmed Nx, NestJS, PostgreSQL, DynamoDB (replaces MongoDB), Redis, Docker Compose.
