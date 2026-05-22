# Marketplace de Originação de Crédito B2B2C — Claude / AI Workflow

This README describes how the project is structured for AI-assisted development under spec-driven development (SSD) discipline.

## 1. Project framing

The repository contains a planned B2B2C credit origination marketplace, framed as Credit-as-a-Service / Financial Distribution-as-a-Service. The product connects:

| Actor | Role |
| --- | --- |
| Financial institutions | Provide credit products through Bank Adapters (one per institution). |
| Bankers / originators | Primary platform users who simulate, compare, propose, contract, and track products. |
| End customers | Borrowers (PF or PJ) who contract through the banker journey. |

## 2. Current repository state

Scaffolding of Phase 0 is in progress. The repository now contains:

- Source documents `1_PRD.md` through `7_ADICIONAL.md`.
- Claude/AI workflow assets under `.claude/`.
- Architecture documentation under `docs/claude/` including ADRs, roadmap, and specs.
- Spec index at `docs/claude/specs/INDEX.md` covering RF01-RF14 and Open Finance.
- Pending-decisions tracker at `docs/claude/PENDING_DECISIONS.md`.

Once Phase 0 scaffolding completes, the repository will also contain the Nx workspace, NestJS apps, React + Vite frontend, Docker Compose stack, and CI/CD assets.

## 3. Confirmed stack (Phase 0)

| Layer | Choice | ADR |
| --- | --- | --- |
| Monorepo | Nx 20 (`apps/` + `libs/`) | ADR-0006 |
| Frontend | React 19 + Vite + Tailwind | ADR-0007 |
| Backend | NestJS 11 + TypeORM | ADR-0008, ADR-0012 |
| SQL | PostgreSQL 16 | ADR-0009 |
| NoSQL | DynamoDB (replaces MongoDB) | ADR-0010 |
| Cache / orchestration state | Redis | ADR-0011 |
| Domain events | Kafka (Zookeeper mode) | ADR-0002, ADR-0016 |
| Operational commands | RabbitMQ | ADR-0002 |
| Bank Adapter mocks | WireMock | ADR-0017 |
| Local dev | Docker Compose | ADR-0015 |
| Observability baseline | `/healthz`, `/metrics`, JSON logs | ADR-0014 |
| CI | GitHub Actions with path filters | ADR-0013 |
| Notifications | SMS + WhatsApp via DynamoDB-backed history | ADR-0019, ADR-0021 |
| BI output | Data Warehouse (product TBD) | ADR-0020 |

Reference stack repo: [reluviari/teddy-open-finance-challenge](https://github.com/reluviari/teddy-open-finance-challenge).

## 4. Specs and roadmap

| Phase | Goal | Specs |
| --- | --- | --- |
| 0 | Monorepo, infrastructure, vehicle financing walking skeleton | TD-0002, TD-0003 |
| 1 | Foundation services (Banker, Institution, Catalog, Customer) | TD-0004 |
| 2 | Simulation and offers | TD-0001 |
| 3 | Ranking and proposal | TD-0001, TD-0005 |
| 4 | Contract, commission, billing | TD-0006, TD-0007, TD-0008 |
| 5 | CRM, notifications, BI | TD-0009, TD-0010, TD-0011 |
| 6 | Open Finance | TD-0012 |

The full RF01-RF14 + Open Finance traceability matrix lives in `docs/claude/specs/INDEX.md` and `docs/claude/PROJECT_CONTEXT.md`.

## 5. Architecture diagram (target)

```mermaid
graph TD
    Banker((Banker)) --> Gateway[API Gateway / Identity]
    Customer((Customer)) -.->|Consent| OpenFinance[Open Finance Consent Service]

    Gateway --> BankerSvc[Banker Service]
    Gateway --> InstitutionSvc[Institution Service]
    Gateway --> CatalogSvc[Product Catalog Service]
    Gateway --> CustomerSvc[Customer Service]
    Gateway --> SimulationSvc[Credit Simulation Service]

    SimulationSvc -->|CreditSimulationCreated| Kafka[(Kafka domain events)]
    Kafka --> Orchestrator[Offer Orchestrator]
    Orchestrator -->|RequestBankOffer| Rabbit[(RabbitMQ work queues)]
    Rabbit --> AdapterA[Bank Adapter A → WireMock A]
    Rabbit --> AdapterB[Bank Adapter B → WireMock B]
    AdapterA -->|OfferReceived| Kafka
    AdapterB -->|OfferReceived| Kafka
    Kafka --> Ranking[Offer Ranking]
    Ranking --> Proposal[Proposal Service]
    Proposal --> Contract[Contract Service]
    Contract --> Commission[Commission Service]
    Contract --> Billing[Billing Service]
    Kafka -.-> CRM[CRM Integration Service]
    Kafka -.-> Notifications[Notification Service - SMS, WhatsApp]
    Kafka -.-> BI[BI / Analytics Service]
    Kafka -.-> Audit[Audit & Compliance Service]
```

## 6. How to run locally

After Phase 0 scaffolding completes:

```bash
cp .env.example .env
npm run compose:build   # primeira vez ou após mudar código (10–20 min)
npm run compose:up      # sobe stack sem rebuild (~1–3 min)
npm run seed:portal     # dados de teste (banker, cliente, instituições)
```

Frontend: `http://localhost:5173` — login `admin@platform.com` / `password123`  
API Gateway: `http://localhost:3000`

## 7. Available commands

After scaffolding, the planned commands follow the reference repo pattern:

| Command | Purpose |
| --- | --- |
| `npm run compose:build` | Rebuild das imagens Docker dos apps (lento; só quando necessário) |
| `npm run compose:up` | Sobe stack completo **sem** rebuild (uso diário) |
| `npm run seed:portal` | Seed idempotente para portal / walking skeleton |
| `npm run dev:portal` | Vite dev server do portal (sem Docker) |
| `npm run dev` | Run all apps in dev mode |
| `npm run build` | Build all apps |
| `npm run test` | Run unit/component tests across apps |
| `npm run test:e2e:back` | Run backend E2E tests |
| `npm run test:e2e:front` | Run Playwright E2E (manual, not in CI) |
| `npm run lint` | Lint all projects |
| `npm run format` | Prettier formatting |

## 8. Folder structure (target)

```txt
.
├── 1_PRD.md ... 7_ADICIONAL.md     Source documents
├── CLAUDE.md                        Project conventions for AI
├── README.md / README_SUGGESTED_CLAUDE.md
├── docker-compose.yml               Full local stack (post-scaffolding)
├── nx.json / package.json / tsconfig.base.json (post-scaffolding)
├── .env.example                     Sample environment variables
├── .github/workflows/               CI workflows per app
├── .githooks/pre-push               Git pre-push hook
├── .claude/                         AI workflow assets
│   ├── agents/
│   ├── commands/
│   ├── skills/
│   └── workflows/
├── docs/
│   └── claude/
│       ├── PROJECT_CONTEXT.md
│       ├── ARCHITECTURE.md
│       ├── DECISIONS.md             ADR-0001 to ADR-0021
│       ├── ROADMAP.md
│       ├── PENDING_DECISIONS.md     Decisions pending per phase
│       ├── TESTING_STRATEGY.md
│       ├── DELIVERY_PROCESS.md
│       └── specs/
│           ├── INDEX.md
│           ├── TD-0001 ... TD-0012
│           └── walking-skeleton-vehicle-financing.md
├── apps/                            Deployable apps (post-scaffolding)
│   ├── banker-portal/               React 19 + Vite
│   ├── api-gateway/                 NestJS
│   ├── identity-service/            NestJS
│   ├── banker-service/              NestJS
│   ├── institution-service/         NestJS (deferred)
│   ├── product-catalog-service/     NestJS
│   ├── customer-service/            NestJS
│   ├── credit-simulation-service/   NestJS
│   ├── offer-orchestrator-service/  NestJS
│   ├── bank-adapter-vehicle-mock-a/ NestJS
│   ├── bank-adapter-vehicle-mock-b/ NestJS
│   └── offer-ranking-service/       NestJS
└── libs/                            Shared code (post-scaffolding)
    ├── domain-types/
    ├── event-schemas/
    ├── command-schemas/
    ├── auth/
    ├── correlation/
    ├── logging/
    └── testing/
```

## 9. Working with Claude under SSD

For non-trivial changes, the workflow is:

1. Read source documents and existing specs.
2. Verify or create a spec under `docs/claude/specs/`.
3. Map RF traceability where applicable.
4. Identify scope, non-goals, constraints, risks, validation, and open questions.
5. Stop for approval before risky implementation.
6. Implement only within approved scope.
7. Validate against the spec.
8. Update PENDING_DECISIONS as decisions are made or new questions emerge.

Specs use the `TD-NNNN` ID convention for technical-design specs. ADRs use `ADR-NNNN` in `docs/claude/DECISIONS.md`.

## 10. Approval gates

Explicit approval required before:

- adding dependencies or selecting a concrete stack;
- broad architecture changes;
- deleting or renaming user-owned files;
- changing auth, billing, schemas, public APIs, or deployment configuration;
- proceeding when requirements or validation are unclear;
- deviating from approved spec scope, non-goals, or acceptance criteria.

## 11. Forbidden behaviors

- Inventing commands, URLs, endpoints, credentials, or product facts.
- Adding dependencies without justification and approval.
- Implementing during spec-only work.
- Refactoring unrelated files.
- Logging or exposing PII.
- Replacing the Kafka/RabbitMQ split without revisiting ADR-0002.
- Sharing databases across services (ADR-0005).
- Committing or pushing without explicit user request.

## 12. Source documents

| File | Purpose |
| --- | --- |
| `1_PRD.md` | Consolidated PRD |
| `2_VISAO_EXECUTIVA.md` | Executive vision and business model |
| `3_VISAO_TECNICA.md` | Technical vision |
| `4_REQUISITOS_FUNCIONAIS.md` | RF01-RF14 |
| `5_ARQUITEURA_REFERENCIA.md` | Reference architecture |
| `6_DIAGRAMA_TEXTUAL.md` | Textual flow diagram |
| `7_ADICIONAL.md` | Conceptual and architectural notes |
| `CLAUDE.md` | Project conventions for AI tooling |
