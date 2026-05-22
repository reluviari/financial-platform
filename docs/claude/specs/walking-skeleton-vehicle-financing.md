---
spec_id: TD-0003
title: Walking Skeleton — Vehicle Financing Simulation Flow
type: technical-design
status: draft
created: 2026-05-21
decision_refs:
  - ADR-0006
  - ADR-0007
  - ADR-0008
  - ADR-0009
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
  - docs/claude/specs/infrastructure-stack-technical-design.md
  - docs/claude/specs/credit-offer-orchestration-technical-design.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0003: Walking Skeleton — Vehicle Financing Simulation Flow

## Summary

Define the minimum scope of services, applications, mocks, and shared libraries required to scaffold a complete end-to-end walking skeleton for the vehicle financing vertical: a banker authenticates, creates a vehicle financing simulation, the platform consults two mock partner institutions in parallel, ranks the returned offers, and displays them in the React + Vite banker portal.

This spec defines what to scaffold first, in what order, and what is explicitly deferred. It does not define domain logic, full business rules, or production-ready behavior. It establishes the structural skeleton on which all later sprints add behavior.

## Problem / request

The infrastructure stack and monorepo foundation are defined in `infrastructure-stack-technical-design.md`. The credit offer orchestration design is defined in `credit-offer-orchestration-technical-design.md`. ADR-0018 confirmed vehicle financing as the first vertical. What is missing is a concrete, scoped, list of which apps and libs to scaffold in the first sprint so that the team can validate the full architecture (Nx, NestJS, Kafka, RabbitMQ, Redis, PostgreSQL, WireMock, Docker Compose) end-to-end with a real flow before adding more verticals or services.

## Goals

- Define the minimum set of NestJS apps required to validate the simulation-to-ranked-offers flow end-to-end.
- Define the React + Vite banker portal scope for the walking skeleton.
- Define the WireMock partner mock scope: two fictitious vehicle financing institutions with fast-response, slow-response, fault, and partial-data scenarios.
- Define the shared `libs/` required by the walking skeleton.
- Define the Docker Compose scope for the walking skeleton.
- Establish what is explicitly deferred to later sprints.

## Non-goals

- This spec does not define proposal, contract, commission, billing, CRM, notification, BI, audit, or Open Finance Consent service implementation. Those are deferred.
- This spec does not define real estate, home equity, consortium, or PF/PJ verticals.
- This spec does not define real partner integrations. All Bank Adapters in this scope are WireMock-backed mocks.
- This spec does not define production deployment, cloud topology, or CI/CD pipelines beyond local Docker Compose validation.
- This spec does not finalize event payload schemas or API endpoint shapes; those are scaffolded as DTOs and refined per service in subsequent specs.
- This spec does not define detailed banker product eligibility rules; the walking skeleton uses a simple flag on the banker entity that allows or denies vehicle financing.

## Walking-skeleton scope

### Apps to scaffold (first sprint)

Foundation apps:

| App | Type | Responsibility (skeleton) |
| --- | --- | --- |
| `apps/banker-portal/` | React 19 + Vite | Login, simulation form, simulation history, ranked-offers display |
| `apps/api-gateway/` | NestJS | JWT validation, correlation ID injection, route forwarding |
| `apps/identity-service/` | NestJS | Login, JWT issuance, banker entity, tenant context |
| `apps/banker-service/` | NestJS | Banker profile, simple `canAccessVehicleFinancing` flag |
| `apps/product-catalog-service/` | NestJS | Vehicle financing product list, eligibility per banker (skeleton: returns the same product list for any eligible banker) |
| `apps/customer-service/` | NestJS | End customer registration with CPF/CNPJ |

Simulation flow apps:

| App | Type | Responsibility (skeleton) |
| --- | --- | --- |
| `apps/credit-simulation-service/` | NestJS | Persist simulation intent for vehicle financing, publish `CreditSimulationCreated` via Outbox |
| `apps/offer-orchestrator-service/` | NestJS | Consume `CreditSimulationCreated`, manage Redis correlation state, dispatch `RequestBankOffer` to two mock institutions, apply timeout, aggregate partial results |
| `apps/bank-adapter-vehicle-mock-a/` | NestJS | Adapter for fictitious vehicle institution A (calls WireMock instance A, normalizes response, publishes `OfferReceived`) |
| `apps/bank-adapter-vehicle-mock-b/` | NestJS | Adapter for fictitious vehicle institution B (calls WireMock instance B, normalizes response, publishes `OfferReceived`) |
| `apps/offer-ranking-service/` | NestJS | Consume `OfferReceived`, rank by lowest rate, return ranked list to banker portal via API Gateway |

Mocks:

| Container | Image | Purpose |
| --- | --- | --- |
| `wiremock-vehicle-a` | `wiremock/wiremock` | Vehicle financing institution A: fast-response, slow-response (above timeout), HTTP 500, partial-data mappings |
| `wiremock-vehicle-b` | `wiremock/wiremock` | Vehicle financing institution B: same fault scenarios as A |

### Apps explicitly deferred

`apps/institution-service/` is implemented under Phase 1 (TD-0004), not TD-0003 walking-skeleton scope.

Deferred to later sprints with their own approved specs:

- `apps/proposal-service/`
- `apps/contract-service/`
- `apps/commission-service/`
- `apps/billing-service/`
- `apps/crm-service/`
- `apps/notification-service/`
- `apps/bi-analytics-service/`
- `apps/audit-service/`
- `apps/open-finance-consent-service/`

### Libs to scaffold (first sprint)

| Lib | Purpose |
| --- | --- |
| `libs/domain-types/` | Banker, Customer, Simulation, Offer, RankedOffer TypeScript interfaces |
| `libs/event-schemas/` | `CreditSimulationCreated`, `OfferReceived` payload types |
| `libs/command-schemas/` | `RequestBankOffer` payload type |
| `libs/auth/` | JWT validation guard, tenant context decorator |
| `libs/correlation/` | Correlation ID middleware, propagation helper for HTTP, Kafka, RabbitMQ |
| `libs/logging/` | Structured JSON logger with PII redaction hook |
| `libs/testing/` | Shared test utilities (in-memory Redis, Kafka test consumer, JWT test factory) |

### Docker Compose scope (first sprint)

Required containers:

- `postgres:16` — shared host with one database per service that needs it
- `redis:7-alpine` — Offer Orchestrator state
- `confluentinc/cp-zookeeper` — Kafka coordination
- `confluentinc/cp-kafka` — Domain events
- `rabbitmq:3-management` — Operational commands
- `wiremock/wiremock` × 2 instances (vehicle A and vehicle B)
- All NestJS apps from the walking-skeleton scope, each with its own Dockerfile

DynamoDB Local is provisioned in the Compose file but not actively used by any walking-skeleton service yet (reserved for later sprints handling enriched profiles and audit archives).

## Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| TD-0003-REQ-01 | A banker can authenticate via the banker portal and receive a JWT issued by the Identity Service. | RF01; ADR-0007 |
| TD-0003-REQ-02 | A banker can submit a vehicle financing simulation through the portal containing at minimum: customer reference, vehicle data placeholder, financing value, and term. | RF04; RF05 |
| TD-0003-REQ-03 | The Credit Simulation Service persists the simulation in PostgreSQL using TypeORM with an Outbox table and publishes `CreditSimulationCreated` to Kafka. | RF05; ADR-0003 |
| TD-0003-REQ-04 | The Offer Orchestrator Service consumes `CreditSimulationCreated`, writes correlation state to Redis with a TTL, and dispatches one `RequestBankOffer` command per eligible mock institution via RabbitMQ. | RF06; ADR-0011 |
| TD-0003-REQ-05 | Each Bank Adapter mock app consumes `RequestBankOffer`, calls its WireMock backend, normalizes the response, and publishes `OfferReceived` to Kafka. | RF06; ADR-0017 |
| TD-0003-REQ-06 | If a Bank Adapter does not respond within the configured timeout, the Offer Orchestrator returns partial results based on adapters that did respond. | RF06; resilience docs |
| TD-0003-REQ-07 | The Offer Ranking Service consumes available offers and returns a ranked list to the banker portal sorted by lowest rate. Ranking by commission and CET is deferred. | RF07 |
| TD-0003-REQ-08 | The banker portal displays the ranked offers received from the Offer Ranking Service via the API Gateway. | RF06; RF07 |
| TD-0003-REQ-09 | Every NestJS app in this scope exposes `GET /healthz` and `GET /metrics` per ADR-0014. | ADR-0014 |
| TD-0003-REQ-10 | A correlation ID is generated at the API Gateway and propagated through HTTP requests, Kafka events, RabbitMQ commands, and logs across the entire flow. | observability docs; ADR-0014 |
| TD-0003-REQ-11 | All authentication and tenant-context enforcement uses `libs/auth/`. No service may implement its own JWT validation. | ADR-0008 |
| TD-0003-REQ-12 | WireMock instances expose at minimum five mappings each: fast response, slow response (above timeout), HTTP 500, connection-reset fault, and partial-data response. | ADR-0017 |
| TD-0003-REQ-13 | The Docker Compose file uses `healthcheck` and `depends_on: condition: service_healthy` for PostgreSQL, Kafka (after Zookeeper is healthy), and RabbitMQ before any application service starts. | ADR-0015; ADR-0016 |
| TD-0003-REQ-14 | The full stack starts with `docker compose up --build` from a clean clone, given a populated `.env` file derived from `.env.example`. | ADR-0015 |
| TD-0003-REQ-15 | Banker eligibility for vehicle financing is enforced through a single boolean flag on the banker entity. Detailed eligibility rules (certifications, commercial agreements) are deferred. | ADR-0018; non-goals |

## Acceptance criteria

| ID | Criterion | Validation |
| --- | --- | --- |
| `AC-TD-0003-01` | The Nx workspace contains all walking-skeleton apps and libs as listed above. | `nx list --projects` shows the expected projects. |
| `AC-TD-0003-02` | `docker compose up --build` brings up all containers; all healthchecks pass. | Manual smoke test on a fresh clone. |
| `AC-TD-0003-03` | A banker can log in via the portal at `http://localhost:5173`. | Manual login with seed credentials. |
| `AC-TD-0003-04` | A banker submits a simulation through the portal and receives a non-empty ranked offer list within the configured timeout. | Manual end-to-end flow. |
| `AC-TD-0003-05` | When WireMock vehicle B is configured to respond above timeout, the banker still receives the offer from vehicle A as a partial result. | Manual flow with WireMock B set to slow-response mapping. |
| `AC-TD-0003-06` | The simulation row exists in the Credit Simulation Service PostgreSQL database after the request. | `psql` query against the service database. |
| `AC-TD-0003-07` | The `CreditSimulationCreated` event is observed on the Kafka topic. | `kafka-console-consumer` against the topic. |
| `AC-TD-0003-08` | The `RequestBankOffer` command is observed on the RabbitMQ queue. | RabbitMQ Management UI. |
| `AC-TD-0003-09` | Every service exposes `/healthz` returning 200 and `/metrics` in Prometheus format. | `curl` against each service. |
| `AC-TD-0003-10` | A single correlation ID is present in every log line emitted across services for one simulation flow. | Log inspection or grep against aggregated logs. |
| `AC-TD-0003-11` | No app under `apps/` imports from another `apps/` directory. | Nx boundary lint passes. |
| `AC-TD-0003-12` | A pre-push hook blocks pushes if unit tests fail in any walking-skeleton app. | Manual test by introducing a failing test. |

## Constraints

1. The walking skeleton is intentionally minimal. Do not add proposal, contract, commission, billing, or async support services in this sprint.
2. Real partner integrations are forbidden in this scope. All Bank Adapters call WireMock.
3. Banker eligibility for the walking skeleton is a single boolean. Do not implement certification or commercial agreement logic yet.
4. Ranking by commission or CET is deferred. Walking skeleton ranks by lowest rate only.
5. Offer fields are minimal: rate, term, monthly payment placeholder, and institution name. Detailed offer schema is deferred to a later spec.
6. PostgreSQL is shared at the container level but each service has an isolated database.
7. PII redaction in logs is mandatory from day one even though customer data is minimal in the skeleton.
8. The Kafka/RabbitMQ split (ADR-0002) and the Outbox requirement (ADR-0003) must not be relaxed in this scope.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/banker-portal/` | Initial Vite app with login, simulation form, ranked offers list |
| `apps/api-gateway/` | Initial NestJS app forwarding to identity, simulation, ranking |
| `apps/identity-service/` | JWT auth, banker entity, seed user |
| `apps/banker-service/` | Banker entity with `canAccessVehicleFinancing` flag |
| `apps/product-catalog-service/` | Vehicle financing product list (static for skeleton) |
| `apps/customer-service/` | Customer registration with CPF/CNPJ |
| `apps/credit-simulation-service/` | Simulation intent, Outbox, `CreditSimulationCreated` |
| `apps/offer-orchestrator-service/` | Redis correlation state, RabbitMQ dispatch, timeout, partial results |
| `apps/bank-adapter-vehicle-mock-a/` | Adapter calling WireMock A, `OfferReceived` |
| `apps/bank-adapter-vehicle-mock-b/` | Adapter calling WireMock B, `OfferReceived` |
| `apps/offer-ranking-service/` | Ranking by lowest rate |
| `libs/domain-types/`, `libs/event-schemas/`, `libs/command-schemas/`, `libs/auth/`, `libs/correlation/`, `libs/logging/`, `libs/testing/` | Shared foundations |
| `docker-compose.yml`, `.env.example`, root `package.json`, `nx.json`, `tsconfig.base.json` | Workspace root configuration |
| `.github/workflows/` | Per-service CI workflows with path filters |
| `.githooks/pre-push` | Pre-push test hook |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| The skeleton accidentally embeds proposal or contract logic. | Scope creep, harder to validate the messaging flow. | Code review and Nx boundary rules; reject PRs that scaffold deferred services. |
| Outbox is implemented incorrectly and events are lost. | Silent data inconsistency. | Add an integration test that crashes the service after DB commit and verifies the event is still published on restart. |
| WireMock mappings don't cover all required fault scenarios. | Timeout and partial-result behavior is not validated. | Mandate the five mapping types in TD-0003-REQ-12 as part of acceptance criteria. |
| Correlation ID is dropped at the Kafka or RabbitMQ boundary. | Observability gap from day one. | Provide propagation helpers in `libs/correlation/` and add a smoke test that asserts a single correlation ID across one simulation flow. |
| Docker Compose startup order causes flaky cold starts. | Local development frustration. | Use `healthcheck` + `depends_on: service_healthy` for all infrastructure containers per ADR-0015 and ADR-0016. |
| Banker eligibility skeleton (single boolean) is later confused for the real eligibility model. | Real certifications and commercial agreements get retro-fitted into a flag. | Mark the flag as `// SKELETON ONLY` in code and deprecate it in the eligibility spec. |

## Validation plan

Documentation validation now:

1. Confirm this spec lists only walking-skeleton apps and libs from `infrastructure-stack-technical-design.md`.
2. Confirm RF01, RF04, RF05, RF06, RF07 traceability is present in the requirements table.
3. Confirm deferred services are listed and not contradicted by any TD-0003 requirement.
4. Confirm WireMock fault scenarios match ADR-0017.
5. Confirm Outbox, correlation ID, healthcheck, and Kafka/RabbitMQ split constraints are preserved.

Future implementation validation when code exists:

1. `docker compose up --build` succeeds on a clean clone with a populated `.env`.
2. Banker portal login, simulation submission, and ranked-offers display work end-to-end.
3. Slow-response WireMock mapping causes partial results without blocking the journey.
4. Correlation ID is preserved across HTTP, Kafka, RabbitMQ, and logs.
5. Each service exposes `/healthz` and `/metrics`.
6. Nx boundary lint passes.
7. Pre-push hook blocks failing tests.

## Open questions

Blocking before scaffolding:

1. Should the two mock vehicle institutions have fictitious names (e.g., `BancoVeicA`, `BancoVeicB`) or model after real Brazilian vehicle financing partners? (Recommendation: fictitious names to avoid implying any real partnership.)
2. What is the timeout target for the Offer Orchestrator in the walking skeleton? (Recommendation: 1500 ms to leave headroom for the approximately 2-second offer display goal.)

Non-blocking until later:

1. Detailed offer schema fields beyond rate, term, monthly payment placeholder, and institution name.
2. PostgreSQL migration tooling per service (TypeORM CLI is the default).
3. Detailed product catalog model.
4. Real WireMock JSON mapping bodies (initial mappings can be minimal).
5. Frontend visual design and Tailwind theme.

## Implementation notes

Suggested order for the first scaffolding sprint:

1. Initialize Nx workspace at the repository root with TypeScript and ESLint defaults.
2. Scaffold `libs/domain-types/`, `libs/event-schemas/`, `libs/command-schemas/`, `libs/auth/`, `libs/correlation/`, `libs/logging/`, `libs/testing/`.
3. Scaffold `apps/identity-service/`, `apps/banker-service/`, `apps/customer-service/`, `apps/product-catalog-service/`, `apps/api-gateway/`.
4. Scaffold `apps/credit-simulation-service/` with the Outbox table and `CreditSimulationCreated` publisher.
5. Scaffold `apps/offer-orchestrator-service/` with Redis state and RabbitMQ dispatch.
6. Scaffold `apps/bank-adapter-vehicle-mock-a/` and `apps/bank-adapter-vehicle-mock-b/` with WireMock client and `OfferReceived` publisher.
7. Scaffold `apps/offer-ranking-service/`.
8. Scaffold `apps/banker-portal/` (React + Vite) with login, simulation form, and ranked-offers display.
9. Author `docker-compose.yml` with all infrastructure containers, two WireMock instances, and all NestJS apps.
10. Add Nx boundary lint, GitHub Actions per-service workflows, and the `.githooks/pre-push` hook.

## Change log

- 2026-05-21: Created walking-skeleton spec for vehicle financing as the first vertical. Confirmed Foundation + Simulation flow services, two WireMock vehicle mocks, deferred all later services to subsequent sprints.
