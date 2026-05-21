# CLAUDE.md

This file defines how Claude Code/OpenClaude should work in this repository.

## Repository state

This repository is currently a documentation and planning repository for a B2B2C credit origination marketplace. There is no application source code, package manifest, README, CI workflow, Docker configuration, or concrete runtime stack yet. Do not invent build, lint, test, typecheck, run, deploy, URLs, credentials, infrastructure, or product behavior until evidence is added.

Current source-of-truth documents:

- `1_PRD.md` — consolidated product requirements, MVP scope, metrics, risks, roadmap.
- `2_VISAO_EXECUTIVA.md` — executive/product strategy and business model.
- `3_VISAO_TECNICA.md` — technical architecture vision.
- `4_REQUISITOS_FUNCIONAIS.md` — functional requirements RF01-RF14.
- `5_ARQUITEURA_REFERENCIA.md` — reference architecture and design patterns.
- `6_DIAGRAMA_TEXTUAL.md` — textual architecture/flow diagram.
- `7_ADICIONAL.md` — expanded conceptual and architectural notes.

Generated Claude Workflow Kit documentation must live under `docs/claude/`. Treat documents directly under the repository root or future user-owned `docs/` files as product documentation unless clearly kit-generated.

## Commands

No build, lint, test, typecheck, local development, or deployment commands are defined yet. Before adding or running commands, inspect the repository for newly added manifests such as `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, Docker/Compose files, Makefiles, or CI workflows.

For documentation-only changes, there is currently no automated validation configured. Use file inspection and layout validation.

## Product context

The target product is a marketplace/“esteira única” for credit origination. It connects three actors:

- Financial institutions: banks, fintechs, and other product providers.
- Bankers/originators: primary platform users who simulate, compare, and originate products for their customer base.
- End customers: individuals or companies taking credit products.

The MVP covers five financial product verticals: vehicle financing, real estate credit, home equity, consortium products, and PF/PJ credit. The business model combines SaaS subscription revenue from bankers with performance/commission revenue on closed contracts.

Primary success metrics called out in the docs include simulation-to-proposal/contract conversion, time to contract, API latency under 200ms, offer display within roughly 2 seconds, 99.9% availability, and test coverage above 80% once code exists.

Functional requirements are identified as RF01-RF14 in `4_REQUISITOS_FUNCIONAIS.md`. Preserve traceability to these RF IDs in specs, implementation issues, code, tests, and reviews where practical.

## High-level architecture

The intended system is an event-driven microservices architecture with roughly 18 specialized services. Keep service boundaries aligned to business domains rather than creating a monolith around the whole origination flow.

Core service groups:

- Identity & Access / API Gateway: authentication, authorization, token validation, MFA for human users, OAuth2/OIDC, and multi-tenant isolation.
- Banker, Financial Institution, and Product Catalog services: manage originators, partner institutions, and financial product configuration.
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

The docs assume database-per-service ownership. Avoid designs where services share tables or reach directly into another service’s database.

Persistence guidance from the architecture docs:

- PostgreSQL/SQL for strongly consistent financial core data such as identity, permissions, contracts, commissions, billing, and other ACID-sensitive records.
- Redis for temporary orchestration state, correlation between requests/responses, timeout management, and low-latency partial offer aggregation.
- NoSQL/object storage may be appropriate for flexible or high-volume data such as enriched profiles, audit artifacts, and document/log storage.

## Security, compliance, and tenancy

Security is central to the product because it handles PII and financial data:

- Enforce strict multi-tenant authorization: each banker can access only their own data and their own customers’ data.
- Use least-privilege scopes such as `banker:read`, `simulation:write`, `proposal:create`, and `contract:sign` when designing authz.
- Mask sensitive data in logs and outputs.
- Treat LGPD compliance, consent capture, and auditability as product requirements, not optional implementation details.
- Use OAuth2/OIDC for user/system auth as appropriate and mTLS for secure B2B/service-to-partner communication.
- Open Finance data usage must be driven by explicit customer consent through the Open Finance Consent Service.

## Observability and operations

Every request/journey should carry a correlation ID across HTTP requests, service boundaries, queues, Kafka events, and structured JSON logs. Design new flows so SRE and operations can trace a simulation through offer orchestration, bank adapters, proposal creation, contract completion, commissions, notifications, and BI/CRM side effects.

Important operational design assumptions:

- External providers are unreliable; bank, CRM, BI, and notification failures should not block the core user journey unless the business flow truly depends on them.
- Bank offer lookups should run in parallel with timeouts and partial results when some institutions are slow or unavailable.
- Asynchronous support services should consume events rather than coupling directly to synchronous contract/proposal completion paths.

## Architecture and design principles

Current evidence is planning documentation only, so SOLID, Clean Architecture, coupling, cohesion, dependency direction, and layer boundaries cannot be verified in code yet.

Future implementation should:

- use bounded contexts/service boundaries mapped to business domains;
- keep domain logic independent from infrastructure adapters;
- enforce database-per-service ownership;
- isolate partner-specific protocols in Bank Adapter services;
- keep operational integrations asynchronous unless the core journey truly depends on them;
- keep dependency direction from interface/infrastructure toward application/domain contracts, not the reverse;
- avoid shared database coupling and cross-service synchronous chains for support capabilities.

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

1. Consult relevant source documents and existing specs.
2. Create or update a spec under `docs/claude/specs/`.
3. Preserve traceability to RF IDs where practical.
4. Define non-goals, risks, validation, and approval gates.
5. Stop for approval before implementation.

Do not implement from an ambiguous, draft, or internally inconsistent spec unless the user explicitly authorizes exploratory work.

## Standard workflow

For any non-trivial task:

1. Inspect relevant files before suggesting or editing.
2. Identify project facts, assumptions, risks, and unknowns.
3. Use `/spec` for durable requirements.
4. Plan scoped changes and list affected files.
5. Stop for approval before broad, risky, destructive, or public-contract changes.
6. Implement incrementally only after approval when approval is required.
7. Run available checks; if none exist, state that clearly.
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
- running destructive, publishing, deployment, migration, or production-affecting commands;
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
