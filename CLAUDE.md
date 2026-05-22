# CLAUDE.md

This file defines how Claude Code/OpenClaude should work in this repository.

## Repository state

This repository contains a B2B2C credit origination marketplace, framed as Credit-as-a-Service / Financial Distribution-as-a-Service. It has moved beyond documentation-only planning and now includes Phase 0 / Phase 1 scaffolding for an Nx + TypeScript workspace.

Current source-of-truth documents:

- `docs/inicial/01-prd.md` — consolidated product requirements, MVP scope, metrics, risks, roadmap.
- `docs/inicial/02-visao-executiva.md` — executive/product strategy and business model.
- `docs/inicial/03-visao-tecnica.md` — technical architecture vision.
- `docs/inicial/04-requisitos-funcionais.md` — functional requirements RF01-RF14.
- `docs/inicial/05-arquitetura-referencia.md` — reference architecture and design patterns.
- `docs/inicial/06-diagrama-textual.md` — textual architecture/flow diagram.
- `docs/inicial/07-adicional.md` — expanded conceptual and architectural notes.
- `docs/claude/PROJECT_CONTEXT.md` — consolidated project context and RF traceability.
- `docs/claude/ARCHITECTURE.md` — architecture, stack, service boundaries, and operational expectations.
- `docs/claude/DECISIONS.md` — ADRs and open architecture decisions.
- `docs/claude/ROADMAP.md` — phase roadmap and implementation status.
- `docs/claude/specs/` — durable specs and reusable spec templates.

Generated Claude Workflow Kit documentation must live under `docs/claude/`. Treat documents directly under the repository root or future user-owned `docs/` files as product documentation unless clearly kit-generated.

## Detected stack and commands

Evidence from `package.json`, `nx.json`, `.github/workflows/`, `docker-compose.yml`, `.env.example`, `apps/`, and `libs/` confirms:

- Node.js >= 20 with npm workspaces (`apps/*`, `libs/*`).
- Nx 22 monorepo with TypeScript.
- NestJS 11 backend services.
- React 19 + Vite banker portal.
- Jest, Vitest, Testing Library, and Playwright dependencies/configuration.
- ESLint flat config and Prettier.
- Docker Compose local stack with PostgreSQL 16, Redis 7, DynamoDB Local, Kafka + Zookeeper, RabbitMQ, WireMock, NestJS apps, and banker portal.
- GitHub Actions CI for Nx affected format/lint/test/build and per-app Docker image build on path changes.

Available npm scripts from `package.json`:

- `npm run lint` — `nx run-many -t lint`.
- `npm run test` — `nx run-many -t test`.
- `npm run build` — `nx run-many -t build`.
- `npm run format` — `nx format:write`.
- `npm run format:check` — `nx format:check`.
- `npm run seed:phase1` / `npm run seed:portal` — run `scripts/seed-phase1.ts`.
- `npm run compose:up` — run `scripts/compose-up.sh`.
- `npm run compose:build` — run `scripts/compose-build.sh`.
- `npm run dev:portal` — `nx serve banker-portal`.

Before running commands, prefer targeted Nx affected or project-specific checks when they are sufficient. Do not run Docker Compose, seed scripts, migrations, deployment, publishing, or external-service-affecting commands without considering side effects and getting approval when appropriate.

## Product context

The product is a marketplace/“esteira única” for credit origination. It connects three actors:

- Financial institutions: banks, fintechs, and other product providers.
- Bankers/originators: primary platform users who simulate, compare, and originate products for their customer base.
- End customers: individuals or companies taking credit products.

The MVP covers five financial product verticals: vehicle financing, real estate credit, home equity, consortium products, and PF/PJ credit. The business model combines SaaS subscription revenue from bankers with performance/commission revenue on closed contracts.

Primary success metrics called out in the docs include simulation-to-proposal/contract conversion, time to contract, API latency under 200ms, offer display within roughly 2 seconds, 99.9% availability, and test coverage above 80% once the platform is mature enough for coverage enforcement.

Functional requirements are identified as RF01-RF14 in `docs/inicial/04-requisitos-funcionais.md`. Preserve traceability to these RF IDs in specs, implementation issues, code, tests, and reviews where practical.

## Current implementation shape

Current workspace evidence includes:

- Deployable apps under `apps/`, including API Gateway, Identity, Banker, Institution, Product Catalog, Customer, Credit Simulation, Offer Orchestrator, Offer Ranking, two vehicle Bank Adapter mocks, banker portal, and E2E projects.
- Shared libraries under `libs/`, including domain types, event schemas, command schemas, auth, correlation, logging, testing, persistence, outbox, and PII utilities.
- Docker assets under `docker/` and `docker-compose.yml`.
- GitHub Actions workflows under `.github/workflows/`.

Treat this as scaffolded implementation still governed by specs and ADRs. Verify current behavior in code before making claims about runtime completeness.

## High-level architecture

The intended system is an event-driven microservices architecture with roughly 18 specialized services. Keep service boundaries aligned to business domains rather than creating a monolith around the whole origination flow.

Core service groups:

- Identity & Access / API Gateway: authentication, authorization, token validation, MFA for human users, OAuth2/OIDC, and multi-tenant isolation.
- Banker, Financial Institution, and Product Catalog services: manage originators, partner institutions, and financial product configuration.
- Customer management/profile services: manage end-customer data and future consent-driven enrichment.
- Credit Simulation Service: captures simulation intent and emits domain events.
- Offer Orchestrator Service: coordinates parallel bank offer requests, tracks temporary orchestration state, applies timeouts, and avoids blocking the user on slow partners.
- Bank Adapter services: one adapter per financial institution to isolate payloads, auth, protocols, SLAs, and partner-specific failures.
- Offer Ranking Service: ranks offers by lowest rate, highest banker commission, or lowest CET.
- Proposal and Contract services: manage chosen offers, document submission, formal analysis, signing, and contract completion.
- Commission and Billing/Subscription services: calculate banker commissions and manage SaaS plans, billing, and renewals.
- CRM, Notification, BI/Analytics, Audit & Compliance, and Open Finance Consent services: asynchronous support capabilities around the main journey.

## Messaging and consistency patterns

The architecture intentionally separates domain events from operational commands:

- Kafka is the domain event backbone for facts that already happened, such as `CreditSimulationCreated`, `ProposalCreated`, `ContractCreated`, and `OfferReceived`. It supports audit history, fan-out to BI/CRM/compliance, and cross-service workflows.
- RabbitMQ is for operational commands and work queues that need retries and DLQs, such as `RequestBankOffer`, CRM sync, and SMS/notification dispatch.
- Transactional Outbox is required for critical services that persist state and publish Kafka events, especially simulation, proposal, and contract flows.
- RabbitMQ queues should have retry and DLQ policies for temporary failures in external systems.

Do not replace the Kafka/RabbitMQ split with a single messaging abstraction without explicitly revisiting the architectural rationale in the documents.

## Data and persistence expectations

Use database-per-service ownership. Avoid designs where services share tables or reach directly into another service’s database.

Persistence guidance from the architecture docs and ADRs:

- PostgreSQL/SQL for strongly consistent financial core data such as identity, permissions, contracts, commissions, billing, and other ACID-sensitive records.
- Redis for temporary orchestration state, correlation between requests/responses, timeout management, and low-latency partial offer aggregation.
- DynamoDB for flexible or high-volume data such as enriched profiles, adapter response archives, notification delivery history, audit artifacts, and metadata where approved by specs.
- Object storage may be appropriate for high-volume document or audit artifacts when a future spec confirms the need.

## Security, compliance, and tenancy

Security is central because the product handles PII and financial data:

- Enforce strict multi-tenant authorization: each banker can access only their own data and their own customers’ data.
- Use least-privilege scopes such as `banker:read`, `simulation:write`, `proposal:create`, and `contract:sign` when designing authz.
- Mask sensitive data in logs, traces, events, DLQs, and command output.
- Treat LGPD compliance, consent capture, and auditability as product requirements, not optional implementation details.
- Use OAuth2/OIDC for user/system auth as appropriate and mTLS or approved alternatives for secure B2B/service-to-partner communication.
- Open Finance data usage must be driven by explicit customer consent through the Open Finance Consent Service.
- Never persist raw partner credentials in service databases; use vault references or environment-backed development placeholders per ADRs.

## Observability and operations

Every request/journey should carry a correlation ID across HTTP requests, service boundaries, queues, Kafka events, structured JSON logs, metrics, and traces where tracing exists. Design new flows so SRE and operations can trace a simulation through offer orchestration, bank adapters, proposal creation, contract completion, commissions, notifications, and BI/CRM side effects.

Important operational design assumptions:

- External providers are unreliable; bank, CRM, BI, and notification failures should not block the core user journey unless the business flow truly depends on them.
- Bank offer lookups should run in parallel with timeouts and partial results when some institutions are slow or unavailable.
- Asynchronous support services should consume events rather than coupling directly to synchronous contract/proposal completion paths.

## Architecture and design principles

Current planning and scaffold evidence show intent toward bounded contexts, database-per-service ownership, partner adapter isolation, and shared infrastructure libraries. Continue verifying implementation against these principles as code matures.

Future and ongoing implementation should:

- use bounded contexts/service boundaries mapped to business domains;
- keep domain logic independent from infrastructure adapters;
- enforce database-per-service ownership;
- isolate partner-specific protocols in Bank Adapter services;
- keep operational integrations asynchronous unless the core journey truly depends on them;
- keep dependency direction from interface/infrastructure toward application/domain contracts, not the reverse;
- avoid shared database coupling and cross-service synchronous chains for support capabilities;
- keep shared libraries focused on contracts and cross-cutting concerns, not hidden business workflows.

## Claude Workflow Kit asset contracts

Use these assets by purpose:

- `.claude/commands/` for short user-invoked actions.
- `.claude/workflows/` for larger multi-step processes.
- `.claude/agents/` for specialist review, planning, or implementation perspectives.
- `.claude/skills/` for reusable capabilities that support commands, workflows, and agents.
- `docs/claude/specs/` for durable requirements contracts, acceptance criteria, non-goals, constraints, and validation expectations.

Commands must include: Goal, When to use, Inputs, Rules, Workflow, Validation, Stop conditions, Output.

Workflows must include: Goal, When to use, Required context, Rules, Workflow, Validation, Stop conditions, Output.

Agents must include frontmatter plus: Goal, When to use, Inputs, What to inspect, Rules, Workflow, Validation, Stop conditions, Output.

Skills must include: Goal, When to use, Inputs, Rules, Procedure, Validation, Stop conditions, Output.

Specs must include: Status, Objective, Background, Scope, Non-goals, Requirements, Acceptance criteria, Constraints, Affected areas, Validation plan, Risks and mitigations, Open questions.

Skills are not slash commands, agents, or project documentation. Specs are contracts, not scaffolding.

## Spec-driven work

Use `/spec` when requirements, acceptance criteria, constraints, or risks need to persist. Use `/implement-spec` only when a spec is approved or the user explicitly authorizes implementation. Use `/validate-spec` before concluding spec-driven work.

For non-trivial product, architecture, API, data, security, billing, or integration work:

1. Consult relevant source documents, ADRs, roadmap, current code, and existing specs.
2. Create or update a spec under `docs/claude/specs/` when durable requirements or acceptance criteria are needed.
3. Preserve traceability to RF IDs where practical.
4. Define non-goals, risks, validation, and approval gates.
5. Stop for approval before implementation when scope, risk, or public contracts require it.

Do not implement from an ambiguous, draft, or internally inconsistent spec unless the user explicitly authorizes exploratory work.

## Standard workflow

For any non-trivial task:

1. Inspect relevant files before suggesting or editing.
2. Identify project facts, assumptions, risks, and unknowns.
3. Use `/spec` for durable requirements when needed.
4. Plan scoped changes and list affected files.
5. Stop for approval before broad, risky, destructive, or public-contract changes.
6. Implement incrementally only after approval when approval is required.
7. Run available relevant checks; if none apply, state that clearly.
8. Validate spec-driven work with `/validate-spec`.
9. Review diffs for unrelated changes.
10. Report concise summary, files changed, validation, risks, and next step.

## Forbidden behaviors

Do not:

- invent commands, URLs, endpoints, credentials, infrastructure, deployment targets, or product facts;
- add dependencies without explicit justification and approval;
- implement features during spec-only work;
- refactor unrelated files;
- change business logic, authentication, authorization, schemas, deployment configuration, or public APIs without approval;
- collapse the documented Kafka/RabbitMQ split without revisiting the rationale;
- share databases across services in future designs;
- log or expose sensitive PII;
- commit or push unless the user explicitly asks.

## Stop conditions

Stop and ask before:

- deleting files or overwriting user work;
- running destructive, publishing, deployment, migration, production-affecting, or external-service commands;
- changing architecture broadly;
- adding major dependencies;
- changing auth, billing, schemas, public API contracts, or deployment configuration;
- proceeding when requirements or validation are unclear for risky work;
- deviating from approved spec scope, non-goals, or acceptance criteria.

## Expected delivery format

At the end of each task, provide:

- summary;
- files changed;
- tests/checks executed;
- risks or missing information;
- next recommended step.
