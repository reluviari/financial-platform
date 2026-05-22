---
spec_id: FS-0001
title: Vehicle Offers Feature
type: feature
status: draft
created: 2026-05-21
rf_refs:
  - RF04
  - RF05
  - RF06
  - RF07
related_specs:
  - docs/claude/specs/walking-skeleton-vehicle-financing.md
  - docs/claude/specs/credit-offer-orchestration-technical-design.md
  - docs/claude/specs/TD-0004-foundation-services.md
related_files:
  - docs/inicial/04-requisitos-funcionais.md
  - docs/claude/ARCHITECTURE.md
  - docs/claude/DECISIONS.md
  - docs/claude/ROADMAP.md
---

# FS-0001: Vehicle Offers Feature

## Status

Draft — awaiting user review and approval before implementation.

## Objective

Enable a banker to start a vehicle financing simulation for an end customer and receive ranked vehicle credit offers from eligible mock financial institutions, without blocking the journey when one partner is slow or unavailable.

This feature is the product-facing contract for the vehicle-offers experience. It depends on the technical boundaries already defined by TD-0001 and TD-0003.

## Background

The marketplace is a B2B2C credit origination platform where bankers use a single journey to simulate, compare, and originate credit products across financial institutions.

Source evidence:

- `docs/inicial/04-requisitos-funcionais.md` defines RF04 for customer selection/registration, RF05 for capturing credit simulation intent, RF06 for automatic offer consultation, and RF07 for offer ranking.
- `docs/claude/specs/credit-offer-orchestration-technical-design.md` defines the event/command design for simulation, orchestration, adapters, and ranking.
- `docs/claude/specs/walking-skeleton-vehicle-financing.md` identifies vehicle financing as the first vertical and defines the walking-skeleton scope.
- `docs/claude/ARCHITECTURE.md` preserves the domain boundaries: API Gateway, Identity, Customer, Credit Simulation, Offer Orchestrator, Bank Adapters, and Offer Ranking.
- `docs/claude/DECISIONS.md` records the Kafka/RabbitMQ split, database-per-service ownership, local WireMock mocks, and observability expectations.

Traceability:

| Source | Feature relevance |
| --- | --- |
| RF04 — Gestão de Cliente Final | Banker must select or create the customer context for simulation. |
| RF05 — Simulação de Crédito | Banker submits vehicle financing intent with value, term, and relevant vehicle/customer data. |
| RF06 — Consulta de Ofertas | Platform consults eligible institutions and returns available offers in near real time. |
| RF07 — Ranking de Ofertas | Platform displays offers in ranked order. Initial vehicle flow uses lowest rate unless a later approved spec expands ranking modes. |
| TD-0001 | Defines orchestration, events, commands, partial results, and service responsibilities. |
| TD-0003 | Defines the vehicle financing walking skeleton and mock-adapter scope. |

## Scope

This feature includes:

1. Banker-facing flow to start a vehicle financing simulation from the banker portal.
2. Customer context selection or creation sufficient to start the simulation.
3. Vehicle financing input capture sufficient for the initial offer lookup.
4. Authentication and tenant context enforcement before simulation creation.
5. Eligibility check that prevents the banker from requesting vehicle offers when vehicle financing is not available to that banker in the current skeleton scope.
6. Simulation creation through the Credit Simulation Service.
7. Offer lookup through the Offer Orchestrator and vehicle Bank Adapter mocks.
8. Partial-result behavior when one mock institution is slow or unavailable.
9. Ranked offer display in the banker portal.
10. Correlation ID propagation and PII-safe logging across the flow.

## Non-goals

This feature does not:

1. Create proposals from selected offers. Proposal flow is covered separately by TD-0005.
2. Implement contract signing, commission calculation, SaaS billing, CRM sync, notifications, BI, audit service, or Open Finance consent flows.
3. Integrate with real banks or real partner credentials.
4. Implement real product eligibility rules based on certifications and commercial agreements beyond the skeleton eligibility control already scoped in TD-0003.
5. Implement ranking by banker commission or CET in the initial feature unless explicitly approved later.
6. Define production deployment, cloud topology, public URLs, or production operations.
7. Store or display unnecessary PII beyond what the approved simulation/customer flow requires.

## Requirements

| ID | Requirement | Source traceability |
| --- | --- | --- |
| FS-0001-REQ-01 | A banker must be authenticated before accessing the vehicle offers flow. | RF05; TD-0001; security docs |
| FS-0001-REQ-02 | The flow must operate within the banker tenant context and must not expose customer or offer data across tenants. | RF04; security docs |
| FS-0001-REQ-03 | The banker must be able to select an existing customer or provide enough customer context to start a vehicle financing simulation. | RF04 |
| FS-0001-REQ-04 | The banker must be able to submit vehicle financing simulation intent with the minimum fields approved by TD-0003: customer reference, vehicle data placeholder, financing value, and term. | RF05; TD-0003 |
| FS-0001-REQ-05 | If the banker is not eligible for vehicle financing in the skeleton scope, the system must block the offer request before dispatching partner commands. | RF03; RF06; TD-0003 |
| FS-0001-REQ-06 | The Credit Simulation Service must persist the simulation intent and publish the simulation-created domain event through the approved outbox-backed flow. | RF05; TD-0001; TD-0003 |
| FS-0001-REQ-07 | The Offer Orchestrator must request offers from eligible vehicle mock institutions in parallel. | RF06; TD-0001; TD-0003 |
| FS-0001-REQ-08 | A slow, failed, or unavailable vehicle mock institution must not block offers from another responding institution. | RF06; TD-0001 |
| FS-0001-REQ-09 | The banker portal must display available ranked offers for the simulation. | RF06; RF07 |
| FS-0001-REQ-10 | Initial ranking must sort offers by lowest rate unless the user approves another ranking mode for this feature. | RF07; TD-0003 |
| FS-0001-REQ-11 | The UI must make partial-result status understandable to the banker when fewer institutions respond than were requested. | RF06; resilience docs |
| FS-0001-REQ-12 | Logs, events, command payloads, and operational outputs must avoid exposing unmasked PII. | LGPD/security docs |
| FS-0001-REQ-13 | A correlation ID must be traceable across portal/API request, simulation creation, offer orchestration, adapter processing, ranking, and logs. | observability docs; TD-0001; TD-0003 |
| FS-0001-REQ-14 | The feature must preserve database-per-service ownership and must not require direct reads from another service database. | architecture docs |
| FS-0001-REQ-15 | The feature must preserve Kafka for domain events and RabbitMQ for operational commands. | ADR-0002; TD-0001 |

## Acceptance criteria

| ID | Criterion | Validation |
| --- | --- | --- |
| FS-0001-AC-01 | An authenticated banker can open the vehicle financing simulation flow in the banker portal. | Manual or E2E portal check. |
| FS-0001-AC-02 | The flow requires customer context before simulation submission. | Unit/component/E2E validation. |
| FS-0001-AC-03 | The banker can submit a vehicle financing simulation with customer reference, vehicle data placeholder, financing value, and term. | API/service test plus portal flow check. |
| FS-0001-AC-04 | A simulation is persisted by the Credit Simulation Service after submission. | Service/integration test. |
| FS-0001-AC-05 | A simulation-created domain event is emitted through the approved outbox-backed path. | Integration test or broker inspection in local stack. |
| FS-0001-AC-06 | Two eligible vehicle mock institutions are requested through the orchestration flow. | Integration test or local broker/adapter logs. |
| FS-0001-AC-07 | When both mock institutions respond successfully, the banker sees a ranked non-empty offer list. | E2E or manual local smoke test. |
| FS-0001-AC-08 | When one mock institution is slow or unavailable, the banker still sees offers from responding institutions and a partial-result indication. | Resilience/E2E smoke test using WireMock scenario. |
| FS-0001-AC-09 | Offers are sorted by lowest rate in the initial feature scope. | Unit test for ranking plus E2E display check. |
| FS-0001-AC-10 | A banker without vehicle-financing eligibility cannot dispatch vehicle offer requests. | Authorization/eligibility test. |
| FS-0001-AC-11 | Logs and emitted operational data for the flow do not contain unmasked CPF/CNPJ, income, or other sensitive customer data. | Log/event inspection and automated redaction tests where available. |
| FS-0001-AC-12 | One correlation ID can be followed across the full vehicle-offers flow. | Log inspection or observability test. |
| FS-0001-AC-13 | No app imports code directly from another `apps/` directory. | Nx boundary lint. |
| FS-0001-AC-14 | Build, lint, and relevant tests pass for affected projects before implementation is considered complete. | Repository-evidenced Nx/npm commands. |

## Constraints

1. This is a spec-only bootstrap. Do not implement until the spec is reviewed and approved.
2. Vehicle financing is the selected initial feature target.
3. Use only mock vehicle institutions in this feature scope; real partner integrations are out of scope.
4. Preserve the Kafka/RabbitMQ split from ADR-0002.
5. Preserve Transactional Outbox for critical persisted state changes that publish domain events.
6. Preserve database-per-service ownership.
7. Preserve tenant isolation, least privilege, LGPD, PII masking, auditability, and correlation IDs.
8. Keep ranking by lowest rate for the initial feature unless the user explicitly expands scope.
9. Do not add proposal, contract, commission, billing, CRM, notification, BI, audit service, or Open Finance behavior to this feature.
10. Do not invent production URLs, cloud infrastructure, real partner credentials, or unapproved endpoint contracts.

## Affected areas

Expected affected areas during future implementation or validation:

| Area | Expected impact |
| --- | --- |
| `apps/banker-portal/` | Vehicle simulation form, customer context, ranked-offers display, partial-result indication. |
| `apps/api-gateway/` | Authenticated route forwarding, tenant/correlation propagation. |
| `apps/identity-service/` | Banker authentication and tenant context. |
| `apps/customer-service/` | Customer context required for simulation. |
| `apps/banker-service/` | Skeleton vehicle-financing eligibility control. |
| `apps/product-catalog-service/` | Vehicle product availability for eligible bankers. |
| `apps/credit-simulation-service/` | Simulation persistence and outbox-backed event publication. |
| `apps/offer-orchestrator-service/` | Parallel vehicle offer requests, Redis state, timeout, partial results. |
| `apps/bank-adapter-vehicle-mock-a/` and `apps/bank-adapter-vehicle-mock-b/` | Mock partner offer requests and normalized offer publication. |
| `apps/offer-ranking-service/` | Lowest-rate ranking for the initial vehicle offer list. |
| `libs/auth/`, `libs/correlation/`, `libs/logging/`, `libs/pii/` | Tenant enforcement, correlation propagation, PII-safe logging. |
| `libs/event-schemas/`, `libs/command-schemas/`, `libs/domain-types/` | Shared contracts for simulation, offer request, offer received, and ranked offer data. |
| `docker-compose.yml`, `docker/wiremock/` | Local stack and mock partner scenarios. |
| Tests and CI | Unit, integration, E2E, lint, build, and formatting validation. |

## Validation plan

Spec validation now:

1. Confirm RF04, RF05, RF06, and RF07 traceability is present.
2. Confirm this feature references TD-0001 and TD-0003 instead of duplicating or contradicting their technical design.
3. Confirm no real partner, production URL, credential, infrastructure, or unapproved endpoint contract is invented.
4. Confirm non-goals exclude proposal, contract, commission, billing, CRM, notification, BI, audit service, and Open Finance behavior.
5. Confirm acceptance criteria are observable and testable.
6. Confirm tenant isolation, LGPD/PII masking, correlation ID, Kafka/RabbitMQ, Outbox, and database ownership constraints are represented.

Future implementation validation:

1. Run targeted affected-project format/lint/test/build checks.
2. Run unit tests for form validation, eligibility checks, ranking by lowest rate, timeout decisions, and redaction helpers.
3. Run integration tests for simulation persistence, outbox publication, orchestration command dispatch, adapter response handling, offer-received event publication, and ranking consumption.
4. Run E2E or manual local smoke test for successful vehicle offers.
5. Run resilience smoke test where one mock institution is slow/unavailable and partial results are shown.
6. Inspect logs/events/commands for correlation ID continuity and PII masking.

Repository-evidenced commands that may apply during future implementation:

- `npm run format:check`
- `npm run lint`
- `npm run test`
- `npm run build`
- targeted `npx nx affected -t lint/test/build` variants from CI where appropriate

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Feature spec duplicates or conflicts with TD-0001/TD-0003. | Conflicting source of truth. | Keep this spec product-facing and reference technical specs for service mechanics. |
| Vehicle mock behavior is mistaken for real partner integration. | Incorrect product expectations. | Mark real partner integration as a non-goal; use fictitious mock institutions only. |
| Partial results are technically supported but unclear to the banker. | Banker may distrust or misread offer availability. | Require a partial-result indication in acceptance criteria. |
| Eligibility skeleton becomes the long-term eligibility model. | Certifications and commercial agreements could be oversimplified. | Keep detailed eligibility as future scope and document the skeleton constraint. |
| PII leaks through logs, events, queues, or DLQs. | LGPD/compliance incident. | Require redaction and validation of operational outputs. |
| Ranking by lowest rate is treated as the final ranking model. | RF07 also requires commission and CET ranking. | Scope lowest-rate ranking to the initial feature and keep commission/CET as later approved expansion. |
| Slow partner behavior degrades the whole journey. | Offer display misses the product goal. | Preserve parallelism, timeout, and partial-result requirements from TD-0001. |
| Test/lint failures are hidden by broad commands. | False confidence in implementation. | Prefer targeted Nx output and capture diagnostics for affected projects. |

## Open questions

Blocking before implementation approval:

1. What exact minimum vehicle fields must the banker enter beyond the current placeholder defined by TD-0003?
2. What user-facing text should explain partial results when one institution times out or fails?
3. Should the banker be able to retry offer lookup from the portal after partial results?
4. What exact eligibility behavior should the portal show when the banker lacks vehicle-financing access?
5. What tie-breaker should be used when two offers have the same lowest rate?

Non-blocking until later feature expansion:

1. Ranking by highest banker commission.
2. Ranking by lowest CET.
3. Selection of offer for proposal creation.
4. Real partner institution names, credentials, SLAs, and contracts.
5. Full vehicle data model and document requirements.
6. Open Finance enrichment during simulation.

## Implementation notes

Implementation should proceed only after approval. Use TD-0001 for orchestration mechanics and TD-0003 for walking-skeleton scope. Keep future implementation incremental:

1. Validate authenticated portal entry and customer context.
2. Submit simulation intent to the approved API/service boundary.
3. Persist simulation and publish the simulation-created event through outbox.
4. Dispatch parallel vehicle offer requests through RabbitMQ.
5. Normalize mock adapter responses and publish offer-received events.
6. Rank by lowest rate.
7. Display ranked offers and partial-result state.
8. Validate PII masking and correlation ID continuity.

## Change log

- 2026-05-21: Created initial feature spec for the Vehicle Offers SSD bootstrap, based on RF04-RF07, TD-0001, and TD-0003.
