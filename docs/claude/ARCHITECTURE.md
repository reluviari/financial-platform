# Architecture

## Status

Implementation scaffolding is present. The repository contains an Nx + TypeScript workspace with NestJS service apps, a React + Vite banker portal, shared libraries, Docker Compose local infrastructure, and GitHub Actions CI. Runtime completeness remains phase-dependent; verify current controllers, modules, tests, and Compose services before claiming a flow is fully implemented.

## Confirmed stack (2026-05-21)

The following stack decisions are formalized in `docs/claude/DECISIONS.md` (ADR-0006 through ADR-0017 and later ADRs) and implemented in repository scaffolding such as `package.json`, `nx.json`, `apps/`, `libs/`, `docker-compose.yml`, and `.github/workflows/`.

Reference implementation used as frontend/monorepo baseline: [reluviari/teddy-open-finance-challenge](https://github.com/reluviari/teddy-open-finance-challenge). Current repository evidence uses Nx 22.7.2, React 19 + Vite, NestJS 11, TypeORM, PostgreSQL 16, Docker Compose, Prometheus metrics, structured JSON logs, and GitHub Actions CI.

| Layer | Confirmed choice | ADR |
| --- | --- | --- |
| Monorepo | Nx 22 workspace with `apps/` and `libs/` | ADR-0006 |
| Banker frontend | React 19 + Vite + React Router | ADR-0007 |
| Backend microservices | NestJS 11 | ADR-0008 |
| PostgreSQL ORM | TypeORM with migrations | ADR-0012 |
| SQL / ACID-sensitive financial data | PostgreSQL 16 | ADR-0009 |
| NoSQL / flexible and high-volume data | DynamoDB (replaces earlier MongoDB mention) | ADR-0010 |
| Orchestration temporary state | Redis | ADR-0011 |
| Local development simulation | Docker Compose with healthcheck-based startup | ADR-0015 |
| Observability baseline | `/healthz`, `/metrics` (Prometheus), structured JSON logs with correlationId | ADR-0014 |
| CI | GitHub Actions with per-app path filters; pre-push hook via `.githooks/` | ADR-0013 |
| Frontend tests | Vitest + Testing Library (component); Playwright (E2E, manual) | ADR-0007 |
| Backend tests | Jest (unit); Jest + Supertest (E2E API) | ADR-0008 |

## Architectural style

The documented target architecture is an event-driven microservices system with roughly 18 specialized services. Boundaries should follow business domains instead of collapsing the origination workflow into a monolith.

The platform is framed as Credit-as-a-Service / Financial Distribution-as-a-Service: a distribution infrastructure that connects bankers, financial institutions, and end customers through a single origination journey.

## Core service groups

| Group | Responsibility |
| --- | --- |
| Identity & Access / API Gateway | Authentication, authorization, MFA, token validation, OAuth2/OIDC, tenant isolation, and correlation ID entry. |
| Banker, Financial Institution, Product Catalog | Originator onboarding/profile/plans, partner institution credentials, product rules, commercial agreements, and catalog configuration. |
| Customer Profile / Customer Management | Customer registration, customer profile data, and future enriched profile data where approved by consent. |
| Credit Simulation | Capture simulation intent and emit domain events. |
| Offer Orchestrator | Coordinate parallel bank requests, temporary orchestration state, timeouts, and partial results. |
| Bank Adapters | One adapter per institution to isolate partner payloads, auth, protocol, SLA, raw responses, and failure modes. |
| Offer Ranking | Rank offers by lowest rate, highest banker commission, or lowest CET. Temporary/cache-oriented data may be appropriate here once implementation exists. |
| Proposal and Contract | Manage chosen offers, document submission, analysis, signing, and contract completion. |
| Commission and Billing/Subscription | Calculate commissions, expose commission tracking, and manage SaaS plans, monthly billing, and renewals. |
| CRM, Notification, BI/Analytics, Audit, Open Finance Consent | Asynchronous support, intelligence, operational follow-up, compliance, consent, and audit capabilities. |

## Messaging

- Kafka is the domain event backbone for facts that happened, such as `CreditSimulationCreated`, `OfferReceived`, `ProposalCreated`, and `ContractCreated`.
- RabbitMQ is for operational commands and work queues requiring retries and DLQs, such as `RequestBankOffer`, CRM sync, and SMS dispatch.
- Transactional Outbox is required where services persist critical state and publish Kafka events.
- Non-critical paths such as CRM synchronization, SMS notifications, and BI feeds should be asynchronous so external failures do not break the core simulation/proposal/contract journey.

## Data ownership and persistence

Use database-per-service ownership. Avoid designs where services share tables or access another service's database directly.

Planned persistence guidance from the documentation and briefing:

| Persistence type | Planned use |
| --- | --- |
| PostgreSQL/SQL | Core financial and ACID-sensitive services such as Identity & Access, Proposal, Contract, Commission, Billing/Subscription, permissions, and access trails. |
| Redis | Temporary orchestration state, request/response correlation, timeout management, and fast partial-offer aggregation. |
| DynamoDB | Flexible or semi-structured data such as enriched customer profiles, partner-adapter response archives, audit artifacts, and BI feed data. DynamoDB replaces the earlier MongoDB reference. See ADR-0010. |
| S3/object storage | High-volume artifacts such as documents, audit artifacts, raw payload archives, or log artifacts if future implementation confirms this need. |

These are architectural directions. Current repository evidence includes local infrastructure and service scaffolding, but production deployment infrastructure remains deferred.

## Security and compliance

- Strict multi-tenant authorization: each banker accesses only their own data and customers.
- Product access is eligibility-based; not all bankers can access all products. Eligibility depends on banker profile, certifications, and commercial agreements.
- Least-privilege scopes such as `banker:read`, `simulation:write`, `proposal:create`, and `contract:sign`.
- OAuth2/OIDC for bankers and internal users; MFA for human users where required.
- API keys and/or mTLS for B2B integrations where appropriate.
- Sensitive data such as CPF and income must be protected; PII must not appear in logs.
- LGPD compliance, explicit Open Finance consent, auditability, and PII masking are requirements.

## Observability

Every journey should carry a correlation ID across HTTP, service calls, queues, Kafka events, tracing, and structured JSON logs.

Operational goals and metrics to support once code exists:

- 99.9% availability target.
- API latency under 200ms where applicable.
- Offer display in roughly 2 seconds.
- P95 latency.
- Bank integration error rate.
- Timeout, retry, DLQ, and partial-result rates.
- Traceability from simulation through offer orchestration, proposal, contract, commissions, BI/CRM, notifications, and audit.

## Roadmap-aligned architecture phases

| Phase | Architecture focus |
| --- | --- |
| Foundation | Identity, banker management, platform base, access control, tenant isolation. |
| Simulations | Bank adapters for vehicle and real estate credit, simulation capture, offer orchestration. |
| Proposals | Ranking engine and proposal submission flow. |
| Financial cycle | Contract finalization, commission engine, billing/subscription integration. |
| Intelligence | BI feeds, CRM integration, SMS/internal alerts. |
| Open Finance | Consent-driven enrichment of credit profiles with shared customer data. |

## SOLID and Clean Architecture assessment

Current scaffolding gives early evidence of separation of concerns through service apps under `apps/`, shared contract/cross-cutting libraries under `libs/`, database-per-service local configuration, bank adapter isolation, and dedicated correlation/logging/outbox/PII utilities. Continue reviewing each implementation against Clean Architecture boundaries as services mature.

Ongoing implementation should verify:

- domain logic stays independent from infrastructure;
- adapters isolate external partner details;
- application services coordinate use cases without owning framework concerns;
- dependency direction points inward toward domain/application contracts;
- support integrations consume events instead of coupling to synchronous core paths;
- partner-specific payloads and raw responses do not leak into core domain services.
