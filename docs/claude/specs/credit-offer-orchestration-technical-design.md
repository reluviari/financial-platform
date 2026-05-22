---
spec_id: TD-0001
title: Credit Offer Orchestration Technical Design
type: technical-design
status: draft
phase: 2
rf_refs:
  - RF05
  - RF06
  - RF07
decision_refs:
  - ADR-0001
  - ADR-0002
  - ADR-0003
  - ADR-0004
  - ADR-0005
  - ADR-0008
  - ADR-0011
  - ADR-0014
  - ADR-0017
  - ADR-0018
related_files:
  - docs/claude/specs/INDEX.md
  - docs/claude/specs/walking-skeleton-vehicle-financing.md
  - docs/claude/specs/TD-0004-foundation-services.md
---

# TD-0001: Credit Offer Orchestration Technical Design

## Status

Draft — awaiting user review and approval before implementation planning.

## Objective

Define the technical design contract for the credit simulation and offer orchestration journey, covering how a banker creates a credit simulation, how partner financial institutions are consulted in parallel, how offers are received and ranked, and how cross-cutting requirements such as tenant isolation, LGPD, auditability, resilience, and observability must be preserved.

## Background

The product is a B2B2C credit origination marketplace framed as Credit-as-a-Service / Financial Distribution-as-a-Service. It connects bankers/originators, financial institutions, and end customers through a single digital origination workflow. The central thesis is to give bankers autonomy, traceability, offer comparison, and commission visibility while giving financial institutions qualified distribution at scale.

Source evidence:

- User briefing defines the strategic framing as Credit-as-a-Service / Financial Distribution-as-a-Service, adds six actors, confirms the dual SaaS/commission business model, defines product eligibility by banker profile/certifications/commercial agreements, and adds KPIs such as TVC, active bankers, bank integration error rate, and P95 latency.

- `docs/inicial/01-prd.md` defines the MVP objective as a digital journey connecting the three marketplace actors, with success metrics including API latency under 200ms, offer display in roughly 2 seconds, 99.9% availability, simulation-to-proposal conversion, and reduced time to contract.
- `docs/inicial/04-requisitos-funcionais.md` defines RF05 — Simulação de Crédito, RF06 — Consulta de Ofertas, and RF07 — Ranking de Ofertas.
- `docs/inicial/03-visao-tecnica.md` defines an event-driven microservices architecture, parallel bank lookups with timeouts, Bank Adapter isolation, Kafka for domain events, RabbitMQ for operational commands, Outbox Pattern, Correlation ID, JSON logs, OAuth2, mTLS, LGPD, and Open Finance consent.
- `docs/inicial/05-arquitetura-referencia.md` reinforces the Kafka/RabbitMQ split, database-per-service ownership, retry/DLQ policies, multi-tenant authorization, and asynchronous support services.
- `docs/inicial/06-diagrama-textual.md` describes the simulation and offer flow from API Gateway/Identity to Credit Simulation Service, Kafka `CreditSimulationCreated`, Offer Orchestrator, RabbitMQ `RequestBankOffer`, Bank Adapters, Kafka `OfferReceived`, and Offer Ranking Service.

Traceability:

| Source requirement | Design relevance |
| --- | --- |
| RF05 — Simulação de Crédito | Captures simulation intent and starts the journey. |
| RF06 — Consulta de Ofertas | Coordinates partner institution offer lookups in near real time. |
| RF07 — Ranking de Ofertas | Orders received offers by lowest rate, highest banker commission, or lowest CET. |
| Security/compliance docs | Requires tenant isolation, LGPD, consent, PII masking, auditability, OAuth2/OIDC, and mTLS. |
| Observability docs | Requires Correlation ID across HTTP, services, queues, Kafka events, logs, and traces. |

## Scope

This technical design covers:

1. The backend service responsibilities for the simulation-to-ranked-offers path.
2. The domain events and operational commands required by the documented Kafka/RabbitMQ split.
3. Temporary orchestration state, timeout behavior, partial-result behavior, retry/DLQ expectations, and idempotency considerations.
4. Data ownership boundaries for Credit Simulation, Offer Orchestrator, Bank Adapters, and Offer Ranking.
5. Banker product eligibility constraints for choosing which partner/product offers can be requested.
6. Security, tenant isolation, LGPD, PII masking, encryption expectations for sensitive data, Open Finance consent dependencies, auditability, and partner communication requirements.
7. Observability requirements for correlation IDs, structured logs, metrics, tracing, and operational diagnostics.
8. Acceptance criteria and validation expectations for future implementation.

## Non-goals

This spec does not:

1. Choose an application programming language, framework, cloud provider, deployment platform, database product beyond the repository’s documented guidance, or concrete vendor tooling.
2. Define public API endpoint paths, request/response schemas, database schemas, Kafka topic names beyond documented event names, RabbitMQ queue names beyond documented command names, or concrete payload formats.
3. Implement application code, infrastructure, CI/CD, migrations, or automated tests.
4. Redesign the full proposal, contract, commission, billing, CRM, notification, BI, or Open Finance journeys beyond their direct interfaces with the offer flow.
5. Replace the documented Kafka/RabbitMQ split with a single messaging abstraction.
6. Define commercial commission formulas, product pricing rules, partner SLA values, or legal consent text not already evidenced in the source documents.

## Requirements

### Functional requirements

| ID | Requirement | Source traceability |
| --- | --- | --- |
| TD-REQ-01 | The API Gateway/Identity boundary must authenticate the banker and enforce tenant authorization before a credit simulation can be created. | RF05; security docs |
| TD-REQ-02 | The Credit Simulation Service must capture the simulation intent, including value, term, purpose, and guarantees when applicable. | RF05 |
| TD-REQ-03 | The Credit Simulation Service must persist its own simulation state and publish a `CreditSimulationCreated` domain event through Kafka after a successful state change. | RF05; architecture docs |
| TD-REQ-04 | Critical state changes that publish Kafka events must use Transactional Outbox or an equivalent explicitly approved consistency mechanism. | architecture docs |
| TD-REQ-05 | The Offer Orchestrator Service must consume simulation-created events and coordinate offer requests to eligible partner institutions without synchronously coupling the user journey to each partner. Eligibility must account for product availability and the banker’s profile, certifications, and commercial agreements. | RF06; briefing; architecture docs |
| TD-REQ-06 | The Offer Orchestrator Service must dispatch one operational `RequestBankOffer` command per target institution through RabbitMQ or an approved operational queue pattern that preserves retry and DLQ behavior. | RF06; architecture docs |
| TD-REQ-07 | Each financial institution integration must be isolated behind its own Bank Adapter Service or equivalent per-institution adapter boundary. | RF06; architecture docs |
| TD-REQ-08 | A slow or unavailable bank adapter must not block offer results from other institutions. The design must support parallel calls, timeouts, and partial results. | RF06; resilience docs |
| TD-REQ-09 | Bank Adapters must publish `OfferReceived` domain events when offers are successfully received and normalized. | RF06; diagram docs |
| TD-REQ-10 | The Offer Ranking Service must rank available offers by at least the documented criteria: lowest rate, highest banker commission, or lowest CET. | RF07 |
| TD-REQ-11 | Ranking must operate only on offers the banker is authorized to view within their tenant/customer context. | RF07; security docs |
| TD-REQ-12 | The design must allow the future Proposal Service to consume or receive a selected ranked offer without requiring direct database access to another service’s owned data. | RF08 adjacency; database-per-service docs |

### Data and ownership requirements

| ID | Requirement | Source traceability |
| --- | --- | --- |
| TD-REQ-13 | Services must own their data stores; no service may directly read or write another service’s database. | architecture docs |
| TD-REQ-14 | Credit Simulation owns simulation intent and simulation lifecycle state. | RF05; architecture docs |
| TD-REQ-15 | Offer Orchestrator owns temporary orchestration/correlation state, timeout tracking, and aggregation state. Redis is an acceptable planned store for this temporary state based on repository guidance. | architecture docs |
| TD-REQ-16 | Bank Adapters own partner-specific protocol/authentication mapping and should not leak partner-specific payloads into core domain services. | RF06; architecture docs |
| TD-REQ-17 | Offer Ranking owns ranking decisions and ranking metadata, but must not become the owner of partner credential handling or simulation intent capture. | RF07; service-boundary docs |

### Messaging and consistency requirements

| ID | Requirement | Source traceability |
| --- | --- | --- |
| TD-REQ-18 | Kafka must be used for domain facts that already happened, including `CreditSimulationCreated` and `OfferReceived`. | architecture docs |
| TD-REQ-19 | RabbitMQ must be used for operational work commands that require retry and DLQ behavior, including `RequestBankOffer`. | architecture docs |
| TD-REQ-20 | Domain event publication from critical services must be traceable to persisted state changes. | Outbox docs |
| TD-REQ-21 | Operational command handling must be idempotent or safely retryable to tolerate RabbitMQ redelivery. | Retry/DLQ docs; distributed-systems requirement derived from documented retry behavior |
| TD-REQ-22 | Domain event consumers must tolerate duplicate or out-of-order events where applicable, or the future implementation must document why the chosen broker/consumer semantics make that unnecessary. | Kafka/event-driven architecture constraint |

### Security, compliance, and tenant isolation requirements

| ID | Requirement | Source traceability |
| --- | --- | --- |
| TD-REQ-23 | Every user-facing operation in the simulation and offer flow must enforce banker/customer tenant boundaries. | security docs |
| TD-REQ-24 | Logs, events, traces, and operational outputs must avoid exposing unmasked PII or sensitive financial data. | LGPD/PII docs |
| TD-REQ-25 | Partner communication must use secure B2B/service-to-partner communication such as API keys and/or mTLS where applicable. | technical docs; briefing |
| TD-REQ-26 | Open Finance data enrichment must only be used when explicit customer consent exists through the Open Finance Consent Service. | Open Finance docs |
| TD-REQ-27 | Critical actions and state transitions must be auditable, including simulation creation, offer request dispatch, offer receipt, ranking, and failures relevant to compliance or dispute resolution. | audit docs |
| TD-REQ-32 | Sensitive data such as CPF, income, and other financial/customer attributes must be protected according to the future data classification policy and must not appear unmasked in logs. | briefing; LGPD/PII docs |

### Observability and operational requirements

| ID | Requirement | Source traceability |
| --- | --- | --- |
| TD-REQ-28 | A Correlation ID must propagate across API Gateway/Identity, Credit Simulation Service, Kafka events, Offer Orchestrator, RabbitMQ commands, Bank Adapters, Offer Ranking, logs, and traces. | observability docs |
| TD-REQ-29 | Services must emit structured JSON logs suitable for technical and operational dashboards. | observability docs |
| TD-REQ-30 | The design must support measuring API latency, offer display latency, P95 latency, partner adapter latency, bank integration error rate, timeout rate, DLQ rate, partial-result rate, and ranking latency. | PRD metrics; briefing; SRE docs |
| TD-REQ-31 | Bank, CRM, BI, and notification failures must not block the core simulation/offer journey unless a documented business dependency requires it. | resilience docs |

## Acceptance criteria

The design is ready for implementation planning when all criteria below are met:

1. The approved design identifies service responsibilities for API Gateway/Identity, Credit Simulation Service, Offer Orchestrator Service, Bank Adapter services, and Offer Ranking Service.
2. The approved design preserves the documented Kafka/RabbitMQ separation: Kafka for domain events and RabbitMQ for operational commands.
3. The approved design includes `CreditSimulationCreated`, `RequestBankOffer`, and `OfferReceived` in the flow, while marking concrete payloads/topic/queue names as future design details if not evidenced.
4. The approved design defines how slow or unavailable partner institutions produce timeout/partial-result behavior instead of blocking all results.
5. The approved design states where Transactional Outbox is required for critical persisted state changes that publish Kafka events.
6. The approved design preserves database-per-service ownership and does not require shared tables or cross-service database reads.
7. The approved design includes product eligibility constraints so offer requests are limited by banker profile, certifications, commercial agreements, and product availability.
8. The approved design includes tenant isolation, PII masking, LGPD/auditability, OAuth2/OIDC boundary expectations, API key and/or mTLS partner communication, encryption expectations for sensitive data, and Open Finance consent constraints.
9. The approved design includes Correlation ID propagation and structured logging expectations across HTTP, service boundaries, RabbitMQ commands, Kafka events, and logs.
10. The approved design includes a validation plan for future implementation without inventing unavailable commands.
11. Open questions that would block implementation are either answered by the user or explicitly deferred outside the first implementation scope.

## Constraints

1. The repository currently contains documentation and planning artifacts only; there is no application source code, package manifest, CI/CD workflow, Docker setup, or executable validation command.
2. Do not invent runtime stack, deployment infrastructure, API endpoints, schemas, credentials, or concrete partner integrations.
3. Maintain RF traceability to RF05, RF06, and RF07 at minimum.
4. Preserve the documented event-driven microservices architecture and service boundaries unless a future approved spec revisits them.
5. Preserve Kafka for domain events and RabbitMQ for operational commands unless a future approved architecture decision revisits this rationale.
6. Use Transactional Outbox for critical persisted state changes that publish Kafka events.
7. Enforce database-per-service ownership.
8. Isolate partner-specific behavior inside Bank Adapter boundaries.
9. Treat LGPD, consent, PII masking, encryption expectations for sensitive data, tenant isolation, product eligibility, and auditability as requirements, not optional enhancements.
10. Propagate Correlation ID across the full journey.
11. Target performance goals remain the documented product goals: API latency under 200ms, offer display in roughly 2 seconds, and measurable P95 latency once implementation exists.

## Affected areas

Planned/future affected areas:

| Area | Expected impact |
| --- | --- |
| API Gateway / Identity | Authentication, authorization, tenant context, correlation ID entry point. |
| Credit Simulation Service | Simulation intent capture, persistence, outbox, `CreditSimulationCreated`. |
| Offer Orchestrator Service | Event consumption, target institution selection, orchestration state, timeout handling, partial results. |
| RabbitMQ operational queues | `RequestBankOffer` dispatch, retries, DLQs, redelivery safety. |
| Bank Adapter services | Partner-specific auth/protocol/payload isolation, external calls, normalization, `OfferReceived`. |
| Kafka domain topics | Simulation and offer domain event publication/consumption. |
| Offer Ranking Service | Ranking criteria and ranked offer presentation/selection readiness. |
| Redis or temporary state store | Correlation, timeout, aggregation, temporary orchestration state if adopted in future implementation. |
| Product eligibility model | Banker profile, certifications, commercial agreements, and product/institution availability used to select eligible offer requests. |
| Audit & Compliance | Critical event/action traceability and LGPD controls. |
| Observability stack | Correlation IDs, logs, metrics, traces, dashboards/alerts once tooling exists. |
| Future tests | Unit, contract, integration, resilience, security, and traceability tests once code exists. |

## Validation plan

Current validation is documentation-only because no executable project commands exist.

### Spec validation now

1. Review this spec against `docs/inicial/01-prd.md`, `docs/inicial/03-visao-tecnica.md`, `docs/inicial/04-requisitos-funcionais.md`, `docs/inicial/05-arquitetura-referencia.md`, and `docs/inicial/06-diagrama-textual.md`.
2. Confirm RF05, RF06, and RF07 are mapped to requirements and acceptance criteria.
3. Confirm no application stack, endpoint path, schema, credential, infrastructure, or partner-specific detail was invented.
4. Confirm Kafka/RabbitMQ split, Transactional Outbox, database-per-service ownership, Bank Adapter isolation, tenant isolation, LGPD, PII masking, auditability, and Correlation ID are represented.
5. Resolve or explicitly defer blocking open questions before implementation.
6. Confirm briefing-specific details are represented: product eligibility by banker profile/certifications/commercial agreements, sensitive-data protection, bank integration error rate, and P95 latency.

### Future implementation validation

When code exists, validation should include:

1. Unit tests for simulation intent capture, authorization checks, timeout decisions, partial-result aggregation, idempotency, and ranking criteria.
2. Contract tests for API Gateway-to-service boundaries, Bank Adapter normalization, domain event payloads, and operational command payloads.
3. Integration tests covering `CreditSimulationCreated` outbox publication, `RequestBankOffer` dispatch, Bank Adapter response handling, `OfferReceived` publication, and ranking consumption.
4. Resilience tests for slow partner responses, failed partner responses, RabbitMQ retries, DLQ routing, duplicate message delivery, and partial offer results.
5. Security tests for tenant isolation, least-privilege scopes, product eligibility enforcement, PII masking in logs/events, sensitive-data protection, and partner communication controls.
6. Observability checks confirming correlation ID propagation across HTTP, service logs, RabbitMQ messages, Kafka events, and traces.
7. Performance checks against the documented goals of API latency under 200ms and offer display in roughly 2 seconds, once implementation and environments exist.

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Partner APIs are slow or unavailable. | Banker waits too long or receives no offers. | Parallel adapter calls, explicit timeouts, partial results, retries/DLQs for operational commands. |
| Kafka/RabbitMQ responsibilities blur during implementation. | Harder auditability, retry semantics, and operational reasoning. | Keep domain facts on Kafka and operational commands on RabbitMQ; require architecture review for deviations. |
| Event publication succeeds/fails independently from database commits. | Lost or duplicated critical domain events. | Use Transactional Outbox for critical state changes. |
| Partner-specific payloads leak into core services. | Coupling and brittle integrations. | Keep one Bank Adapter boundary per institution or equivalent adapter isolation. |
| Tenant isolation gaps expose customer or banker data. | LGPD/compliance breach and trust loss. | Enforce authorization at entry points and service boundaries; include tenant context in events/commands without exposing sensitive data unnecessarily. |
| PII appears in logs, traces, events, or DLQ payloads. | Compliance and privacy incident. | Define masking/redaction rules before implementation; test logging/event output. |
| Ranking criteria are underspecified. | Product ambiguity and inconsistent offer ordering. | Confirm business definitions for rate, banker commission, and CET before implementation. |
| Performance targets are treated as guaranteed without environment evidence. | Unrealistic implementation acceptance. | Treat <200ms API and ~2s offers as target metrics requiring future performance validation. |
| Banker product eligibility is not enforced before offer requests. | Bankers could see or request products they are not allowed to originate. | Model eligibility using banker profile, certifications, commercial agreements, and product/institution availability before dispatching `RequestBankOffer`. |
| Open Finance data is used without explicit consent. | LGPD/compliance violation. | Route enrichment through Open Finance Consent Service and block enrichment without consent. |

## Open questions

Blocking before implementation:

1. Which exact credit product vertical should be implemented first for the simulation/offer journey: vehicle financing, real estate credit, home equity, consortium, PF/PJ credit, or multiple verticals?
2. What are the initial partner institutions or adapter targets for the MVP, if any are already chosen?
3. What exact banker profile, certification, and commercial-agreement rules determine product eligibility?
4. What exact business definitions should be used for “lowest rate”, “highest banker commission”, and “lowest CET” ranking when offers are incomplete or tied?
5. What timeout target should apply to partner offer requests to support the roughly 2-second offer display goal?
6. What minimum offer fields are required for ranking and proposal creation?
7. Which customer and simulation fields are considered PII and must be masked in logs, events, traces, and DLQs?
8. What consent states from the Open Finance Consent Service permit data enrichment during simulation?

Non-blocking until later implementation/design detail:

1. Concrete API endpoint paths and payload schemas.
2. Concrete Kafka topic names and RabbitMQ queue/exchange names.
3. Concrete data schemas per service.
4. Concrete observability tooling and dashboard definitions.
5. Concrete cloud, runtime, language, and framework choices.
6. Exact retry backoff policy, DLQ retention policy, and alert thresholds.

## Implementation notes

Future implementation should proceed only after this spec or a successor design is approved. Implementation planning should decompose the work by service boundary and preserve the event/command flow:

1. API Gateway/Identity authenticates the banker and propagates tenant context and correlation ID.
2. Credit Simulation Service records the simulation intent and publishes `CreditSimulationCreated` through an outbox-backed Kafka flow.
3. Offer Orchestrator consumes the event, stores temporary correlation/orchestration state, and dispatches `RequestBankOffer` commands through RabbitMQ.
4. Bank Adapters consume institution-specific commands, call partner systems through isolated protocols/auth, normalize successful responses, and publish `OfferReceived` domain events.
5. Offer Ranking consumes available offers and ranks them by approved criteria.
6. Downstream proposal creation consumes or receives only approved selected-offer data without cross-service database coupling.

## Change log

- 2026-05-21: Updated spec with user briefing details for Credit-as-a-Service framing, product eligibility, sensitive-data protection, P95 latency, and bank integration error metrics.
- 2026-05-21: Created initial SSD technical design spec from existing repository documentation.
