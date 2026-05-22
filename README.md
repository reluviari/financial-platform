# Marketplace de Originação de Crédito B2B2C

A B2B2C credit origination marketplace that connects bankers/originators, financial institutions, and end customers through a single digital journey for simulation, offer comparison, proposal flow, and future contract/commission operations.

## Market context and value proposition

The platform is positioned as Credit-as-a-Service / Financial Distribution-as-a-Service.

| Audience | Value |
| --- | --- |
| Bankers/originators | Replace fragmented bank portals with a single journey for product access, simulations, comparison, tracking, and commission visibility. |
| Financial institutions | Distribute credit products through qualified originators without exposing legacy-system complexity. |
| End customers | Receive a faster, more transparent borrowing experience through their banker. |
| Platform owner | Monetize through SaaS subscriptions, commissions per closed contract, and operational intelligence. |

## Local architecture

```mermaid
graph TD
    Portal[banker-portal React + Vite] --> Gateway[api-gateway NestJS]

    Gateway --> Identity[identity-service]
    Gateway --> Banker[banker-service]
    Gateway --> Institution[institution-service]
    Gateway --> Catalog[product-catalog-service]
    Gateway --> Customer[customer-service]
    Gateway --> Simulation[credit-simulation-service]
    Gateway --> Ranking[offer-ranking-service]

    Simulation --> Orchestrator[offer-orchestrator-service]
    Orchestrator --> AdapterA[bank-adapter-vehicle-mock-a]
    Orchestrator --> AdapterB[bank-adapter-vehicle-mock-b]
    AdapterA --> WireMockA[WireMock vehicle A]
    AdapterB --> WireMockB[WireMock vehicle B]
    Orchestrator --> Redis[(Redis)]
    Ranking --> Redis

    Identity --> Postgres[(PostgreSQL)]
    Banker --> Postgres
    Institution --> Postgres
    Catalog --> Postgres
    Customer --> Postgres
    Simulation --> Postgres

    Simulation -. domain events .-> Kafka[(Kafka)]
    Orchestrator -. commands .-> RabbitMQ[(RabbitMQ)]
    Kafka -. future consumers .-> CRM[CRM / BI / Notifications / Audit]
    Dynamo[(DynamoDB Local)] -. flexible stores .-> CRM
```

## Prerequisites

| Tool | Evidence |
| --- | --- |
| Node.js >= 20 | `package.json` `engines.node`, `.nvmrc` |
| npm | `package-lock.json`, npm workspaces in `package.json` |
| Docker / Docker Compose | `docker-compose.yml`, `docker/` |

## How to run locally

```bash
cp .env.example .env
npm install
npm run compose:build
npm run compose:up
npm run seed:portal
```

For portal-only development:

```bash
npm run dev:portal
```

Local ports are defined in `.env.example`. Safe local seed credentials are also documented there and are marked local-development only.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run Nx lint targets across projects. |
| `npm run test` | Run Nx test targets across projects. |
| `npm run build` | Run Nx build targets across projects. |
| `npm run format` | Apply Nx/Prettier formatting. |
| `npm run format:check` | Check formatting without writing. |
| `npm run seed:phase1` | Seed Phase 1 local development data. |
| `npm run seed:portal` | Alias for Phase 1 portal seed. |
| `npm run compose:up` | Start the full local stack without rebuild (~1–3 min; `scripts/compose-up.sh`). |
| `npm run compose:build` | Rebuild Docker images for all app services (first time or after code changes; `scripts/compose-build.sh`). |
| `npm run dev:portal` | Serve the banker portal through Nx. |

CI uses affected checks from `.github/workflows/ci.yml`:

```bash
npx nx format:check
npx nx affected -t lint --parallel=3
npx nx affected -t test --parallel=3 --ci --code-coverage
npx nx affected -t build --parallel=3
```

## Main functional scope

| Requirement | Capability | Current phase/spec |
| --- | --- | --- |
| RF01 | Banker management | TD-0004 |
| RF02 | Financial institution management | TD-0004 |
| RF03 | Product catalog | TD-0004 |
| RF04 | End customer management | TD-0004 |
| RF05 | Credit simulation | TD-0001 / walking skeleton |
| RF06 | Offer lookup | TD-0001 / walking skeleton |
| RF07 | Offer ranking | TD-0001 / walking skeleton |
| RF08 | Proposal creation | TD-0005 |
| RF09 | Contract completion | TD-0006 |
| RF10 | Commission engine | TD-0007 |
| RF11 | SaaS billing/subscription | TD-0008 |
| RF12 | CRM integration | TD-0009 |
| RF13 | SMS and WhatsApp notification | TD-0010 |
| RF14 | BI/Analytics | TD-0011 |
| Open Finance | Consent and profile enrichment | TD-0012 |

## API endpoints

Repository documentation currently identifies these local walking-skeleton routes. Verify current controllers before relying on the full contract.

| Service | Endpoint | Purpose |
| --- | --- | --- |
| API Gateway | Proxy routes under `/api/v1/*` | Entry point for auth, foundation services, simulations, and rankings. |
| Identity Service | `POST /api/v1/auth/login` | JWT skeleton login for local flow. |
| Credit Simulation Service | `POST /api/v1/simulations` | Create a vehicle simulation and trigger offer orchestration. |
| Offer Orchestrator Service | `POST /api/v1/orchestrations` | Run parallel adapter calls with timeout and Redis state. |
| Bank Adapter Vehicle Mock A/B | `POST /api/v1/offers/request` | Normalize offers from WireMock-backed partner mocks. |
| Offer Ranking Service | `GET /api/v1/rankings/:simulationId` | Read ranked offers for a simulation. |
| Health endpoints | `/healthz`, `/readyz`, `/metrics` | Service health/readiness/Prometheus baseline where implemented. |

## Technology stack

| Layer | Technology | Evidence |
| --- | --- | --- |
| Monorepo | Nx 22 | `package.json`, `nx.json` |
| Language | TypeScript | `tsconfig.base.json`, app/lib configs |
| Backend | NestJS 11 | `@nestjs/*` dependencies, apps under `apps/*-service` |
| Frontend | React 19 + Vite | `react`, `vite`, `@nx/vite`, `apps/banker-portal` |
| SQL | PostgreSQL 16 | `docker-compose.yml`, ADRs |
| ORM | TypeORM | `typeorm`, `@nestjs/typeorm` dependencies |
| Cache/orchestration state | Redis 7 | `docker-compose.yml`, ADRs |
| Domain events | Kafka + Zookeeper | `docker-compose.yml`, ADRs |
| Operational commands | RabbitMQ | `docker-compose.yml`, ADRs |
| NoSQL local | DynamoDB Local | `docker-compose.yml`, `.env.example` |
| Bank mocks | WireMock | `docker-compose.yml`, `docker/wiremock/` |
| Logging/metrics | Pino + Prometheus client | `nestjs-pino`, `pino`, `prom-client` dependencies |
| Testing | Jest, Vitest, Playwright, Testing Library | `package.json`, project configs |
| CI | GitHub Actions | `.github/workflows/ci.yml`, `.github/workflows/docker-build.yml` |

## Folder structure

```txt
.
├── docs/inicial/01-prd.md ... docs/inicial/07-adicional.md   Product and architecture source documents
├── CLAUDE.md                      Repository working rules
├── apps/                          Deployable applications and E2E projects
├── libs/                          Shared contracts and cross-cutting libraries
├── docker/                        Shared Dockerfiles, init scripts, WireMock mappings
├── docker-compose.yml             Local multi-service stack
├── docs/claude/                   Architecture, ADRs, roadmap, delivery, specs
├── .github/workflows/             CI and Docker image build workflows
├── scripts/                       Local helper and seed scripts
├── package.json                   npm scripts and dependencies
└── nx.json                        Nx workspace configuration
```

## Testing strategy and commands

| Check | Command |
| --- | --- |
| Format | `npm run format:check` |
| Lint | `npm run lint` |
| Unit/component tests | `npm run test` |
| Build | `npm run build` |
| Affected CI-style checks | `npx nx affected -t lint/test/build` variants from CI |
| Frontend E2E | Playwright projects exist; confirm exact target with Nx before running. |

Testing expectations include tenant isolation, PII masking, consent enforcement, outbox publication, event/command schema compatibility, adapter timeout/partial-result behavior, and correlation ID propagation.

## CI/CD

GitHub Actions workflows are present:

| Workflow | Purpose |
| --- | --- |
| `.github/workflows/ci.yml` | On push/PR to `master` or `main`: install, format check, lint affected, test affected with coverage, build affected. |
| `.github/workflows/docker-build.yml` | On PR path changes: detect changed apps and build per-app Docker images without pushing. |

No production deployment workflow is evidenced in the repository.

## Observability

The local architecture and ADRs define a baseline of:

- `/healthz` and `/readyz` service health/readiness where implemented;
- `/metrics` Prometheus endpoint;
- structured JSON logs;
- correlation IDs across HTTP, services, queues, events, and logs;
- PII redaction in logs and operational outputs.

## Decisions and trade-offs

| Decision | Rationale |
| --- | --- |
| Microservices by business domain | Preserves service ownership and independent evolution of the origination journey. |
| Kafka + RabbitMQ split | Kafka stores domain facts and fan-out history; RabbitMQ handles operational commands with retry/DLQ semantics. |
| Database-per-service ownership | Avoids shared-table coupling between services. |
| One Bank Adapter per institution | Isolates partner protocols, credentials, payloads, and failures. |
| Redis for orchestration state | Keeps temporary offer aggregation and timeout tracking low-latency and ephemeral. |
| DynamoDB for flexible/high-volume records | Keeps semi-structured operational history out of ACID financial stores. |
| Vehicle financing first | Reduces vertical complexity while proving the simulation-to-offers walking skeleton. |

See `docs/claude/DECISIONS.md` for ADR details and open decisions.
