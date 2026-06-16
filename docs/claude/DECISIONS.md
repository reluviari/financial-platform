# Decisions

This file records architecture and infrastructure decisions as ADRs (Architecture Decision Records). Each entry includes the rationale and how to apply the decision going forward.

## ADR-0001: Event-driven microservices architecture

**Why:** The product connects three marketplace actors through a multi-step origination journey with parallel external integrations. An event-driven microservices approach provides domain isolation, independent scalability, asynchronous partner communication, and auditability of all financial state transitions.

Evidence: `docs/inicial/01-prd.md`, `docs/inicial/03-visao-tecnica.md`, `docs/inicial/05-arquitetura-referencia.md`, `docs/inicial/06-diagrama-textual.md`, user briefing.

**How to apply:** Maintain approximately 18 specialized services with boundaries aligned to business domains. Do not collapse the origination workflow into a monolith. Keep domain logic independent of infrastructure adapters. Preserve database-per-service ownership.

## ADR-0002: Kafka for domain events; RabbitMQ for operational commands

**Why:** Domain facts that already happened (such as `CreditSimulationCreated` and `ContractCreated`) need history, fan-out, and audit-trail semantics that Kafka provides. Operational commands (such as `RequestBankOffer`, CRM sync, and SMS dispatch) need retry and DLQ semantics that RabbitMQ provides. Using both avoids forcing a single broker to serve two incompatible messaging semantics.

Evidence: `docs/inicial/03-visao-tecnica.md`, `docs/inicial/05-arquitetura-referencia.md`, user briefing.

**How to apply:** Route domain events through Kafka topics. Route work commands and operational tasks through RabbitMQ queues with retry and DLQ policies. Do not collapse these two brokers into a single abstraction without revisiting this rationale explicitly.

## ADR-0003: Transactional Outbox for critical state changes that publish Kafka events

**Why:** A service that writes state to its database and then publishes a Kafka event can fail between the two operations, losing the event. The Transactional Outbox pattern ensures the event is only published after the database transaction commits, providing atomic guarantees.

Evidence: `docs/inicial/03-visao-tecnica.md`, `docs/inicial/05-arquitetura-referencia.md`, `docs/inicial/01-prd.md`, user briefing.

**How to apply:** Implement Outbox in at least Credit Simulation Service, Proposal Service, and Contract Service. Write events to an outbox table in the same transaction as the domain state change. Use a relay process to publish confirmed events to Kafka.

## ADR-0004: One Bank Adapter service per financial institution

**Why:** Each financial institution has its own API protocol, authentication, payload format, and SLA behavior. Isolating each bank in a dedicated adapter prevents partner-specific failures from affecting other institutions or core services, and allows each adapter to be versioned and deployed independently.

Evidence: `docs/inicial/03-visao-tecnica.md`, `docs/inicial/05-arquitetura-referencia.md`, user briefing.

**How to apply:** Create one Bank Adapter app per institution in the Nx monorepo. Each adapter handles only its institution's auth, payload normalization, and error handling. Do not allow partner-specific payloads or protocols to leak into core domain services.

## ADR-0005: Database-per-service ownership

**Why:** Shared databases create implicit coupling between services, making independent deployments difficult and increasing the risk that changes in one service corrupt another's data. Database-per-service enforces clear ownership and enables independent schema evolution.

Evidence: `CLAUDE.md`, `docs/inicial/07-adicional.md`, user briefing.

**How to apply:** Each microservice owns its data store. No service may read or write another service's database directly. Use events, APIs, or approved shared-read models where cross-service data is needed.

## ADR-0006: Nx monorepo for all platform applications and services

**Why:** An Nx monorepo keeps all microservices, adapters, the banker frontend, and shared libraries in one versioned repository. Nx provides incremental builds, affected-command pruning, code generators, and strong support for both NestJS and Next.js apps. This reduces duplication of shared types, API contracts, event schemas, and configuration while maintaining independent deployment of each service.

Evidence: User confirmation (2026-05-21).

**How to apply:** Structure the Nx workspace with `apps/` for deployable services and applications, and `libs/` for shared domain types, utility functions, event schemas, DTO contracts, and configuration. Each microservice is a separate Nx app. Do not put all business logic in a single app. Preserve service domain boundaries.

## ADR-0007: React 19 + Vite for the banker-facing frontend

**Why:** The reference implementation (`ACME-open-finance-challenge`) validates React 19 + Vite as a productive, proven frontend stack in the same Nx monorepo setup. Vite provides fast hot-reload and optimized production builds. React Hook Form handles form validation, React Router manages routing and URL state, Recharts covers dashboard charts, and Tailwind CSS covers styling. This stack integrates naturally with the Nx monorepo and shares TypeScript type libraries with NestJS backend services. It supersedes the earlier Next.js mention.

Evidence: User confirmation via reference to `reluviari/ACME-open-finance-challenge` (2026-05-21). Supersedes the earlier Next.js reference.

**How to apply:** Create a React + Vite app at `apps/banker-portal/` in the Nx workspace. Use React Router for client-side routing and protected routes. Use React Hook Form for simulation, proposal, and onboarding forms. All API calls route through the API Gateway; the frontend must attach the banker's JWT on every request and enforce tenant context. Use Vitest + Testing Library for component tests and Playwright for E2E browser tests, following the same pattern as the reference repo. Do not embed direct database or service calls in the frontend.

## ADR-0008: NestJS for backend microservices

**Why:** NestJS has first-class support for Kafka consumers and producers via `@nestjs/microservices`, RabbitMQ transports, TypeORM or Prisma for PostgreSQL, and modular DI-based architecture aligned with Clean Architecture. Using TypeScript across both frontend (Next.js) and backend (NestJS) allows shared type libraries in the Nx monorepo. NestJS Nx generators are well-supported and reduce scaffolding overhead.

Evidence: User confirmation (Next.js + Nx, 2026-05-21), architecture requirements, user briefing.

**How to apply:** Each backend microservice is a NestJS app in `apps/` within the Nx workspace. Use NestJS modules to separate domain, application, and infrastructure layers per service. Use `@nestjs/microservices` for Kafka and RabbitMQ transports. Share event schemas, DTOs, and domain types through `libs/`.

## ADR-0009: PostgreSQL for ACID-sensitive financial core data

**Why:** Financial data such as contracts, proposals, commissions, billing records, identity and access, and audit trails require strong consistency, ACID transactions, and relational integrity. PostgreSQL is a proven, open-source relational database that satisfies these requirements and has strong ORM support in the NestJS ecosystem.

Evidence: `docs/claude/ARCHITECTURE.md`, `docs/inicial/07-adicional.md`, user briefing, project documentation.

**How to apply:** All services that manage financial state, identity, permissions, contracts, proposals, commissions, and billing must use PostgreSQL. Each service owns its own PostgreSQL database or isolated schema. For Docker local development, run a shared PostgreSQL container with separate databases per service.

## ADR-0010: DynamoDB for flexible and high-volume NoSQL data

**Why:** Some platform data is flexible or semi-structured: enriched customer profiles from Open Finance, partner adapter response archives, audit artifacts, and session metadata. DynamoDB provides a serverless, horizontally scalable NoSQL option that avoids relational schema migration overhead and aligns with AWS cloud deployment. This decision supersedes the MongoDB mention in earlier architecture documentation.

Evidence: User confirmation (2026-05-21). Supersedes MongoDB references in `docs/claude/ARCHITECTURE.md`.

**How to apply:** Use DynamoDB for enriched customer profiles, adapter response archives, flexible metadata, and audit artifact storage. For local development, run DynamoDB Local via Docker Compose. Do not use DynamoDB for ACID-sensitive financial records that belong in PostgreSQL. Use the AWS SDK v3 (`@aws-sdk/client-dynamodb` / `@aws-sdk/lib-dynamodb`) for DynamoDB access in NestJS services.

## ADR-0011: Redis for Offer Orchestrator temporary state

**Why:** The Offer Orchestrator manages temporary correlation state, timeout tracking, and partial offer aggregation with low-latency requirements during the simulation-to-offers flow. Redis provides in-memory key-value storage suitable for ephemeral orchestration state, request correlation, and TTL-based timeout enforcement.

Evidence: `docs/claude/ARCHITECTURE.md`, `docs/inicial/07-adicional.md`, `docs/claude/specs/credit-offer-orchestration-technical-design.md`, user briefing.

**How to apply:** Use Redis exclusively for temporary and ephemeral orchestration state in the Offer Orchestrator Service. Do not store durable financial records or audit data in Redis. Set appropriate TTLs for correlation keys and partial offer state. For local development, run Redis via Docker Compose.

## ADR-0012: TypeORM as ORM for NestJS services on PostgreSQL

**Why:** The reference implementation (`ACME-open-finance-challenge`) uses TypeORM with NestJS and PostgreSQL successfully, including migrations, entity definitions, soft deletes, and audit timestamps. TypeORM has first-class NestJS integration via `@nestjs/typeorm`, supports the decorator-based entity model, and provides a migration CLI compatible with the financial platform's need for versioned schema changes.

Evidence: Reference repo stack (`reluviari/ACME-open-finance-challenge`), user confirmation (2026-05-21). Closes the TypeORM vs Prisma open question in favor of TypeORM.

**How to apply:** Use TypeORM as the ORM for all PostgreSQL-backed NestJS services. Define entities with decorators. Use TypeORM migrations for schema evolution. Each service owns its own migrations directory. Use `class-validator` and `class-transformer` for DTO validation, following the reference pattern.

## ADR-0013: GitHub Actions CI with per-app path-filtered pipelines and pre-push hooks

**Why:** The reference implementation validates a CI pattern where separate GitHub Actions workflows run for frontend and backend changes using path filters, so a change in one app does not trigger the other app's pipeline. A pre-push git hook blocks pushes when tests fail. This reduces CI noise and shortens feedback loops in a monorepo with many independent services.

Evidence: Reference repo CI structure (`reluviari/ACME-open-finance-challenge`), user confirmation (2026-05-21).

**How to apply:** Create separate GitHub Actions workflow files per service/app group with `paths` filters. Each workflow runs lint, unit tests, and build steps. Backend workflows run E2E tests against a PostgreSQL service container. A `.githooks/pre-push` hook runs unit and E2E tests before push and is activated via `prepare` script in `package.json`. Playwright E2E frontend tests run manually before releases, not in CI, due to infrastructure cost.

## ADR-0014: Observability baseline — health endpoint, Prometheus metrics, and structured JSON logs per service

**Why:** The reference implementation ships `/healthz`, `/metrics` (Prometheus format), and structured JSON logs as baseline observability for every service. Health endpoints allow load balancers and orchestrators to detect unhealthy instances. Prometheus metrics enable dashboards and alerting. Structured JSON logs enable aggregation and correlation in tools such as CloudWatch, Datadog, or ELK.

Evidence: Reference repo observability implementation (`reluviari/ACME-open-finance-challenge`), architecture docs, user briefing Correlation ID requirement.

**How to apply:** Every NestJS service must expose `GET /healthz` and `GET /metrics` (Prometheus). All logs must be structured JSON with at minimum `timestamp`, `level`, `context`, `message`, and `correlationId`. Use the `libs/logging/` shared library for consistent log format. PII fields must be redacted before logging. This baseline does not preclude adding OpenTelemetry tracing or a richer observability stack in a future approved spec.

## ADR-0015: Docker Compose for local development simulation

**Why:** The platform requires multiple infrastructure services (PostgreSQL, DynamoDB Local, Redis, Kafka, RabbitMQ) alongside several application microservices and Bank Adapter mocks. Docker Compose provides a portable, version-controlled way to run the full local environment without cloud dependencies. The reference repo (`ACME-open-finance-challenge`) validates this approach with `healthcheck` + `depends_on: condition: service_healthy` ensuring startup ordering.

Evidence: User confirmation (2026-05-21), reference repo pattern, project architecture requirements.

**How to apply:** Maintain a `docker-compose.yml` at the repository root. Use `healthcheck` and `depends_on: condition: service_healthy` to manage startup order. Include all infrastructure containers. Include Bank Adapter mock containers (WireMock or Mockoon) to simulate partner APIs with configurable latency for testing timeout and partial-result behavior. Each application service must have a `Dockerfile` when code exists. Use a `compose.override.yml` for development-specific overrides. Reference credentials via environment variables; do not commit real secrets to the Compose file. Provide a `.env.example` with all required variable names and safe placeholder values.

## ADR-0016: Kafka in Zookeeper mode for local development

**Why:** The Zookeeper-mode Kafka image (`confluentinc/cp-kafka` + `confluentinc/cp-zookeeper`) is the most documented and battle-tested combination for local Docker Compose setups. KRaft mode is the future of Kafka but, as of the project decision date, has fewer mature reference Compose configurations and tooling examples than the Zookeeper-based stack. Choosing Zookeeper now reduces local-environment risk during MVP scaffolding.

Evidence: User confirmation (2026-05-21).

**How to apply:** In `docker-compose.yml`, run a `zookeeper` container and a `kafka` container with the `KAFKA_ZOOKEEPER_CONNECT` environment variable pointing at the Zookeeper service. Add `healthcheck` for both containers and use `depends_on: condition: service_healthy` so dependent services wait for Kafka to be ready. Migration from Zookeeper to KRaft mode is a future decision that requires a new ADR.

## ADR-0017: WireMock for Bank Adapter mocks

**Why:** Bank Adapter testing requires simulating slow responses (above timeout), connection resets, partial failures, malformed responses, and successful response variants. WireMock supports all of these natively through fixed-delay, random-delay, fault injection, and JSON-file-based stub configuration that can be versioned in the repository. WireMock has an official Docker image. Mockoon is GUI-first and weaker for advanced fault injection scenarios, which are central to validating the parallel-with-timeout pattern from ADR-0008-related resilience requirements.

Evidence: Project decision (2026-05-21).

**How to apply:** Use the official `wiremock/wiremock` Docker image in `docker-compose.yml`. Store stub mappings as JSON files under `apps/bank-adapter-mock/<institution>/mappings/` and mount them into the WireMock container. Define at minimum: a fast-response mapping, a slow-response mapping (latency above the configured Bank Adapter timeout), a connection-reset fault mapping, an HTTP 500 mapping, and a partial-data response mapping. Each mock institution has its own port or path prefix.

## ADR-0018: Vehicle financing as the first product vertical for MVP scaffolding

**Why:** Vehicle financing has the simplest simulation input shape (CPF/CNPJ plus vehicle data and value/term), the most established partner API patterns in the Brazilian market, and is explicitly named in the briefing as a target audience for "lojistas, concessionárias e bankers especializados". It avoids the additional complexity of real estate appraisal, home equity property documentation, consortium quota mechanics, and PF/PJ payroll-link analysis. Scaffolding this vertical first allows the full simulation-to-ranked-offers walking skeleton (RF05, RF06, RF07) to be validated end-to-end without partner-specific dependencies that are unique to other verticals.

Evidence: Project decision (2026-05-21), `docs/inicial/01-prd.md` MVP product list, `docs/inicial/02-visao-executiva.md` vehicle financing audience description, `docs/claude/specs/credit-offer-orchestration-technical-design.md` scope.

**How to apply:** The first scaffolding sprint covers Foundation services (API Gateway, Identity, Banker, Product Catalog, Customer) plus the Simulation phase services for vehicle financing (Credit Simulation, Offer Orchestrator, two Bank Adapter mocks for vehicle financing institutions, Offer Ranking) and the React + Vite banker portal. Proposal, Contract, Commission, Billing, CRM, Notification, BI, Audit, and Open Finance Consent services are deferred to later sprints with their own approved specs. Real estate, home equity, consortium, and PF/PJ verticals are deferred until vehicle financing is validated end-to-end.

## ADR-0019: Notification Service supports SMS and WhatsApp channels

**Why:** The original RF13 mentioned SMS only. The product feature mapping (2026-05-21) explicitly added WhatsApp as a notification channel for stakeholders. WhatsApp is widely adopted in the Brazilian banker and customer market and improves notification reach for contract completion alerts and operational warnings. Both channels share the same operational command pattern and benefit from the same retry and DLQ semantics.

Evidence: User feature mapping (2026-05-21), RF13.

**How to apply:** The Notification Service exposes two outbound channels (SMS and WhatsApp) through a single command interface dispatched via RabbitMQ. Each channel uses its own provider (for example, Twilio for SMS and a WhatsApp Business API provider). Channel selection is determined by the consuming service or by the recipient's preferred channel attribute. PII fields in payloads must be redacted in logs and DLQs. Provider credentials are environment-variable injected per ADR-0015.

## ADR-0020: BI/Analytics output targets a Data Warehouse

**Why:** RF14 requires structured data delivery every 30 minutes covering TVC, conversion funnel, and performance per banker or product. A Data Warehouse is the natural destination for this analytical workload because it supports columnar storage, batch ingestion, and aggregation queries that are not well served by transactional PostgreSQL or by ephemeral Redis or DynamoDB. The user feature mapping (2026-05-21) confirms NoSQL/Data Warehouse as the persistence target for BI/Analytics.

Evidence: User feature mapping (2026-05-21), RF14.

**How to apply:** The BI/Analytics Service consumes Kafka domain events and produces aggregated artifacts at a 30-minute cadence to a Data Warehouse target. The concrete Data Warehouse product (Redshift, BigQuery, Snowflake, Athena over S3, or another) is deferred to a later approved spec; the architectural commitment is that the BI output destination is a columnar analytical store and not a transactional database. Operational integrations such as CRM still use RabbitMQ and PostgreSQL where appropriate.

## ADR-0021: Notification Service uses DynamoDB for delivery history

**Why:** Notification dispatch produces a high volume of append-only events (sent, delivered, failed, retried) that benefit from a flexible schema and horizontal scalability without relational integrity requirements. Historical lookups are typically by recipient or correlation ID, which fit DynamoDB key access patterns. PostgreSQL would create unnecessary write pressure on the financial core. The user feature mapping (2026-05-21) confirmed DynamoDB or Redis for the Notification Service; DynamoDB is chosen because Redis is not durable and is reserved for ephemeral orchestration state per ADR-0011.

Evidence: User feature mapping (2026-05-21), RF13, ADR-0010, ADR-0011.

**How to apply:** The Notification Service writes delivery records (one per send attempt) to a DynamoDB table partitioned by recipient or correlation ID. Time-to-live policies may be applied to expire historical records when business retention rules allow. PII (phone numbers, message content with names) must be masked or hashed when archiving outside operational retention windows. Real-time alerting and dashboarding use Prometheus metrics exposed by the service per ADR-0014, not DynamoDB scans.

## ADR-0022: Partner credentials via environment variables in MVP; AWS Secrets Manager in production

**Why:** Phase 1 needs institution credential references without operating a vault cluster locally. Storing only a vault path or env key name in the Institution Service database satisfies ADR security rules while keeping local Docker Compose simple. AWS Secrets Manager aligns with a likely AWS production target and matches common Brazilian fintech practice.

Evidence: TD-0004 open question P1-Q1; user selection 2026-05-21.

**How to apply:** Institution Service persists `credentialVaultRef` (env var name in dev, Secrets Manager ARN/path in production). Never persist raw API keys, client secrets, or certificates in PostgreSQL. Bank Adapters resolve credentials at runtime from the referenced store.

## ADR-0023: Three banker SaaS plans gate product vertical access

**Why:** The commercial model combines SaaS subscriptions with performance commissions. Tiered plans let the platform monetize broader product access while keeping a low-friction entry tier for vehicle-only bankers.

Evidence: TD-0004; user briefing; user selection 2026-05-21.

**How to apply:** Define plans `free`, `basic`, and `premium`. **free** enables vehicle financing only. **basic** adds PF/PJ credit. **premium** enables all MVP verticals (vehicle, real estate, home equity, consortium, PF/PJ). Product Catalog eligibility rules must include `allowedPlans`. Billing Service (TD-0008) will enforce payment status later; Banker Service stores the plan reference.

## ADR-0024: Certification taxonomy CPA-10, AAI, and CRECI gate product eligibility

**Why:** Regulated credit distribution requires proof that bankers hold appropriate credentials for the products they originate. A minimal taxonomy covers general, investment, and real-estate channels without over-engineering third-party verification in MVP.

Evidence: TD-0004; user selection 2026-05-21.

**How to apply:** Banker Service stores certifications with type (`CPA-10`, `AAI`, `CRECI`), issue date, and expiry. Product Catalog `eligibilityRules.requiredCertifications` lists one or more required types. Eligibility queries fail when no valid (non-expired) certification matches. Third-party verification integrations are deferred.

## ADR-0025: Transactional Outbox cleanup — 7-day retention, batches of 1000

**Why:** Published outbox rows accumulate quickly under event-heavy flows. A bounded retention policy prevents unbounded PostgreSQL growth while keeping a short audit window for operational debugging.

Evidence: TD-0004 risk on outbox growth; user selection 2026-05-21.

**How to apply:** Each service with an outbox table runs a scheduled cleanup job (cron or NestJS scheduler) that deletes rows in `published` status older than 7 days, processing at most 1000 rows per execution. Failed rows follow a separate operational policy (manual replay or DLQ) and are not auto-deleted in MVP.

## ADR-0026: Kafka domain events use JSON envelopes (Zod) in MVP

**Why:** Walking skeleton and local Compose need fast iteration without a schema registry. Zod contracts in `libs/event-schemas` give runtime validation and TypeScript types.

Evidence: P2-Q5 resolved 2026-05-22; outbox relay already publishes JSON.

**How to apply:** All Kafka topics use versioned JSON envelopes (`eventName`, `eventVersion`, `payload`). Avro/Protobuf may be introduced later with a compatibility policy.

## ADR-0027: Proposal documents — MinIO locally, S3 in production

**Why:** RF08 requires object storage for binaries; local developers need S3-compatible storage without AWS credentials.

Evidence: P3-Q1 resolved 2026-05-22; `proposal-service` stores references only in PostgreSQL.

**How to apply:** `docker-compose` runs MinIO; production uses AWS S3 (or equivalent) with the same key layout `proposals/{proposalId}/{documentType}-{fileName}`. Upload via service API in MVP (presigned URLs deferred).

## ADR-0028: Contract signing — mock adapter in MVP; no wet signature

**Why:** TD-0006 requires a signature integration path before production partners are chosen. A local mock adapter unblocks the contract walking skeleton without committing to Clicksign, ZapSign, or DocuSign APIs.

Evidence: P4-Q1 and P4-Q2 resolved 2026-05-26 by user selection.

**How to apply:** Implement `signature-adapter-mock` consuming RabbitMQ `RequestSignature` and simulating provider callbacks via WireMock. Wet signature / manual upload is **out of MVP**. Real provider selection remains a future ADR when commercial agreements exist.

## ADR-0029: SaaS billing — mock payment adapter, BRL, 7-day grace

**Why:** TD-0008 needs a payment path for invoice confirmation and default/reactivation events without binding to Asaas, Iugu, Stripe, or Pagar.me in the walking skeleton.

Evidence: P4-Q3, P4-Q4, P4-Q5 resolved 2026-05-26.

**How to apply:** Implement `payment-adapter-mock` for `RequestPayment` commands. Store amounts as `NUMERIC` in **BRL** only. Monthly billing cycle with **7-day grace period** after due date before emitting `SubscriptionDefaulted`. Multi-currency deferred.

## ADR-0030: Commission calculation — precedence and gross MVP policy

**Why:** TD-0007 needs deterministic rule resolution and a clear financial policy for the first ledger implementation without blocking on commercial fee negotiations.

Evidence: P4-Q6, P4-Q7, P4-Q8 resolved 2026-05-26.

**How to apply:** Resolve commission rules in order: **banker override** (Banker Service) → **institution commercial agreement** (Institution Service) → **product default** (Product Catalog). Accrue **gross** commission on `ContractSigned` with rule snapshot persisted. Platform fee and deductions are deferred. **Distrato / `CommissionReverted`** flows are deferred to a later phase; do not implement reversal in the Phase 4 walking skeleton.

## Open decisions

The following decisions remain open and must be resolved before or during implementation:

- Initial product vertical for the first implementation sprint (vehicle financing, real estate credit, home equity, consortium, or PF/PJ credit).
- Initial partner institutions and concrete Bank Adapter targets for the MVP.
- Exact banker eligibility rules: profile attributes, certifications, and commercial agreement conditions that gate product access.
- Business definitions for ranking criteria: lowest rate, highest banker commission, and lowest CET when offers are incomplete or tied.
- Timeout target for partner offer requests to support the approximately 2-second offer display goal.
- Minimum required offer fields for ranking and proposal creation.
- PII field catalog and masking and encryption policy by data surface (logs, events, DLQs, traces).
- Open Finance consent state model.
- CI/CD deployment topology (frontend: Vercel confirmed via reference repo; backend cloud target for production: AWS ECS, GKE, or Render).
- OpenTelemetry tracing and log aggregation tooling (Datadog, CloudWatch, or other).
- API style and schema governance per service group (REST via Swagger confirmed for NestJS services; GraphQL or BFF for banker portal if needed).
- Event schema format and compatibility policy (Avro, JSON Schema, or Protobuf).
- Exact retry backoff, DLQ retention, and alert thresholds per service.
- Initial partner institutions for the vehicle financing vertical mocks (names of banks/fintechs to model after, even if the mocks are fictional during MVP).
- Concrete Bank Adapter mapping JSON design (fields, response shapes per institution mock).
