# Marketplace de Originação de Crédito B2B2C

## 1. Project summary

This repository documents a planned B2B2C credit origination marketplace, framed as Credit-as-a-Service / Financial Distribution-as-a-Service. The product is designed as a single digital origination flow connecting:

| Actor | Role |
| --- | --- |
| Financial institutions | Provide credit and financial products through secure partner integrations. |
| Bankers/originators | Simulate, compare, propose, contract, and track products for their customer base. |
| End customers | Borrow credit or financial products through the banker journey. |

The current repository contains product and architecture planning documents only. No application source code, runtime stack, build scripts, tests, CI/CD, or deployment configuration have been added yet.

## 2. Market context and value proposition

The platform targets a fragmented credit origination workflow where bankers often need multiple portals, manual processes, and limited commission visibility. The proposed value is a unified financial distribution platform where bankers can compare offers across institutions, track proposals, and monetize through SaaS subscriptions and performance commissions.

Value by audience:

| Audience | Value proposition |
| --- | --- |
| Bankers | Autonomy, product variety, faster simulations/proposals, comparison tools, and commission visibility. |
| Financial institutions | Qualified distribution at scale without exposing legacy complexity to the channel. |
| End customers | More transparent, faster, digital borrowing experience. |
| Platform owner | SaaS revenue, commission revenue, and accumulated operational intelligence. |

MVP product verticals:

| Vertical | Scope from planning docs / briefing |
| --- | --- |
| Vehicle financing | Vehicle and CPF/CNPJ-driven credit simulations; targeted at car dealers and specialized bankers. |
| Real estate credit | PF/PJ credit with real estate guarantees; targeted at real estate agents and specialized brokers. |
| Home equity | Credit backed by real estate collateral, with lower rates and longer terms. |
| Consortium | Auto, real estate, and services consortium products. |
| PF/PJ credit | Working capital, personal loans, and payroll-linked/consignado where applicable. |

Product access is eligibility-based. Not all bankers have access to all products; access depends on profile, certifications, and specific commercial agreements.

## 3. Personas and actors

| Persona | Role and needs |
| --- | --- |
| Banker / originator | Primary user. Needs autonomy, product variety, and visibility into commission tracking. |
| End customer | Borrower. Needs a transparent, quick, and digital experience to obtain credit. |
| Financial institution | Supplier such as bank, fintech, or insurer. Needs high-quality lead distribution and secure integration. |
| Internal commercial team | Manages growth, partnerships, commercial agreements, and contract performance. |
| Backoffice / operations | Handles support, audits, and problem resolution. |
| SRE / tech team | Ensures availability, security, performance, and observability. |

## 4. Local architecture diagram

The architecture is a planned event-driven microservices model. It has not been implemented in code yet.

```mermaid
graph TD
    Banker((Banker / Originator)) -->|Simulates credit| Gateway[API Gateway / Identity]
    Customer((End Customer)) -.->|Gives consent| OpenFinance[Open Finance Consent Service]

    Gateway --> BankerSvc[Banker Service]
    Gateway --> InstitutionSvc[Financial Institution Service]
    Gateway --> CatalogSvc[Product Catalog Service]
    Gateway --> SimulationSvc[Credit Simulation Service]

    SimulationSvc -->|CreditSimulationCreated| Kafka[(Kafka domain events)]
    Kafka --> Orchestrator[Offer Orchestrator Service]
    Orchestrator -->|RequestBankOffer| Rabbit[(RabbitMQ work queues)]
    Rabbit --> AdapterA[Bank Adapter A]
    Rabbit --> AdapterB[Bank Adapter B]
    Rabbit --> AdapterC[Bank Adapter C]

    AdapterA -->|OfferReceived| Kafka
    AdapterB -->|OfferReceived| Kafka
    AdapterC -->|OfferReceived| Kafka
    Kafka --> Ranking[Offer Ranking Service]
    Ranking --> Proposal[Proposal Service]
    Proposal --> Contract[Contract Service]
    Contract --> Commission[Commission Service]
    Contract --> Billing[Billing / Subscription Service]
    Contract --> CRM[CRM Integration Service]
    Contract --> Notifications[Notification Service]
    Contract --> BI[BI / Analytics Service]
    Kafka -.-> Audit[Audit & Compliance Service]
```

## 5. Prerequisites

No local runtime prerequisites are evidenced yet because no application stack or package manifests exist.

Before implementation begins, add and document the selected stack, package manager, runtime versions, and local infrastructure requirements.

## 6. How to run locally

Not available yet. This repository is documentation-only at this stage.

## 7. Available scripts or commands

No scripts or commands are currently defined.

| Category | Current status |
| --- | --- |
| Install dependencies | Not defined |
| Run application | Not defined |
| Test | Not defined |
| Lint | Not defined |
| Typecheck | Not defined |
| Build | Not defined |
| Docker/Compose | Not defined |
| Deploy | Not defined |

## 8. Main functional scope

The MVP requirements are tracked as RF01-RF14 in `4_REQUISITOS_FUNCIONAIS.md`.

| Area | Requirements |
| --- | --- |
| Management and catalog | RF01 Banker management, RF02 financial institution management, RF03 product catalog |
| Credit journey | RF04 customer management, RF05 credit simulation, RF06 offer consultation, RF07 offer ranking, RF08 proposal creation, RF09 contracting |
| Financial operations | RF10 commissions, RF11 SaaS subscription management |
| Integrations and intelligence | RF12 CRM integration, RF13 notifications, RF14 BI export |

Key feature groups from the briefing:

- Management modules for banker onboarding/plans and financial institution credentials/product rules.
- Multi-institution simulations with offer ranking by interest rate, CET, or banker commission.
- Digital proposal-to-contract flow integrated with external bank APIs.
- Real-time commission dashboards and automated monthly SaaS billing for bankers.
- Asynchronous CRM synchronization, SMS notifications for internal teams, and BI feeds refreshed every 30 minutes.

## 9. API endpoints

No API endpoints are implemented or documented as concrete contracts yet.

## 10. Technology stack

No concrete application stack is evidenced by repository files. The documents define architectural technology choices, not implemented package dependencies.

| Area | Planned or documented direction |
| --- | --- |
| Architecture style | Event-driven microservices |
| Domain events | Kafka |
| Operational commands/work queues | RabbitMQ |
| Strong consistency storage | PostgreSQL/SQL, especially identity, permissions, proposals, contracts, commissions, billing, and access trails |
| Temporary orchestration state | Redis |
| Flexible/semi-structured data | MongoDB/NoSQL may be appropriate for enriched profiles or adapter-side flexible data |
| High-volume artifacts | S3/object storage may be appropriate for documents, audit artifacts, raw payload archives, or log artifacts |
| User/system auth | OAuth2/OIDC, MFA for human users |
| B2B/service-to-partner security | API keys and/or mTLS where applicable |
| Observability | Correlation ID, structured JSON logs, tracing expectations |
| Compliance | LGPD, auditability, explicit Open Finance consent, encryption of sensitive data, no PII in logs |

## 11. Folder structure

```txt
.
├── 1_PRD.md
├── 2_VISAO_EXECUTIVA.md
├── 3_VISAO_TECNICA.md
├── 4_REQUISITOS_FUNCIONAIS.md
├── 5_ARQUITEURA_REFERENCIA.md
├── 6_DIAGRAMA_TEXTUAL.md
├── 7_ADICIONAL.md
├── CLAUDE.md
├── README_SUGGESTED_CLAUDE.md
├── .claude/
│   ├── agents/
│   ├── commands/
│   ├── skills/
│   └── workflows/
└── docs/
    └── claude/
        ├── PROJECT_CONTEXT.md
        ├── ARCHITECTURE.md
        ├── DECISIONS.md
        ├── TESTING_STRATEGY.md
        ├── DELIVERY_PROCESS.md
        └── specs/
```

## 12. Testing strategy and commands

No automated tests exist yet because there is no application code.

Planned quality expectations from the documents:

| Quality area | Expectation |
| --- | --- |
| Coverage | Target above 80% once code exists |
| Performance | Internal APIs below 200ms; offers displayed in roughly 2 seconds; monitor P95 latency |
| Availability | 99.9% target |
| Resilience | Timeouts, retries, DLQs, asynchronous side effects |
| Traceability | Correlation ID across services, queues, events, and logs |
| Compliance | LGPD, audit trail, encryption of sensitive data, no PII in logs, consent enforcement |

## 13. CI/CD

No CI/CD configuration is present.

## 14. Observability

The planned observability model requires:

- correlation IDs across HTTP, services, queues, Kafka events, and logs;
- structured JSON logs;
- traceability from simulation through offer orchestration, proposal, contract, commissions, BI/CRM, notifications, and audit;
- dashboards for technical and executive metrics once implementation exists;
- monitoring of API uptime, bank integration error rate, P95 latency, timeout rate, retry/DLQ rate, and partial-result rate.

## 15. Decisions and trade-offs

| Decision | Rationale from planning docs / briefing |
| --- | --- |
| Event-driven microservices | Supports scale, resilience, and domain-oriented service ownership. |
| Kafka for domain events | Preserves historical facts and supports audit, BI, CRM, and fan-out consumers. |
| RabbitMQ for commands | Supports operational work queues, retries, and DLQs for external interactions. |
| Bank Adapter per institution | Isolates partner payloads, auth, protocols, SLAs, raw responses, and failures. |
| Parallel bank offer lookup with timeout | Avoids blocking bankers on slow or unavailable institutions. |
| Transactional Outbox | Prevents inconsistencies between database writes and Kafka event publication. |
| Database per service | Avoids persistence coupling across service boundaries. |
| Polyglot persistence | Uses SQL for financial consistency and NoSQL/object storage for flexible or high-volume data. |
| Explicit Open Finance consent | Supports LGPD-aligned customer data sharing. |
| Product eligibility by banker profile | Prevents assuming every banker can access every product. |

## 16. Market insights and competitive references

These are strategic references from the briefing, not implemented features:

| Reference | Insight |
| --- | --- |
| Teddy Open Finance | Positions credit origination as a bridge over legacy barriers and has reported large-scale origination. |
| Franq | Focuses on independent/personal bankers, a broad digital product store, and monthly subscription pricing. |
| Creditas | Operates a collateralized credit ecosystem with partner portal and training/academy concepts. |
| PicPay/BX Blue | Highlights strategic movement toward guaranteed/payroll-linked credit. |
| Grafeno | Benchmarks white-label financial platform positioning. |

## 17. Future recommendations

These are recommendations for when implementation starts, not current repository facts:

- Select and document the concrete application stack before adding code.
- Add executable commands for install, run, test, lint, typecheck, and build.
- Define service-level API contracts and event schemas with RF traceability.
- Add ADRs for stack choice, event schema governance, tenancy model, product eligibility, and adapter strategy.
- Add CI checks once the first package manifest or build system exists.
