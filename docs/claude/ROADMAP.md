# Roadmap

This roadmap organizes the platform evolution by phase and links each phase to its specs and ADRs.

## Phase 0 — Foundation (infrastructure and walking skeleton)

Goal: stand up the monorepo, infrastructure, and a minimal end-to-end vehicle financing flow proving the architecture works.

| Item | Spec | ADRs | Status |
| --- | --- | --- | --- |
| Nx monorepo with React+Vite, NestJS, PostgreSQL, DynamoDB, Redis, Docker Compose | TD-0002 | ADR-0006, 0007, 0008, 0009, 0010, 0011, 0012, 0013, 0014, 0015, 0016, 0017 | Validated |
| Walking skeleton for vehicle financing | TD-0003 | ADR-0018 | Validated (Kafka `CreditSimulationCreated` → orchestrator; RabbitMQ `RequestBankOffer`; portal E2E spec) |

Scaffold delivered on 2026-05-21:

- Nx 22 workspace with `apps/` and `libs/`, `tsconfig.base.json` path aliases (`@platform/*`), and root `eslint.config.cjs` (flat config) + `.prettierrc`.
- 7 libraries: `domain-types`, `event-schemas`, `command-schemas`, `auth`, `correlation`, `logging`, `testing` (each with unit tests passing).
- 12 NestJS apps wired with `nestjs-pino`, correlation middleware, `/healthz`, `/readyz`, `/metrics` (Prometheus): `api-gateway`, `identity-service`, `banker-service`, `institution-service`, `product-catalog-service`, `customer-service`, `credit-simulation-service`, `offer-orchestrator-service`, `bank-adapter-vehicle-mock-a`, `bank-adapter-vehicle-mock-b`, `offer-ranking-service`. (`institution-service` was out of TD-0003 walking-skeleton scope; delivered in Phase 1 per TD-0004.)
- 1 React + Vite + Tailwind frontend `banker-portal` with Playwright e2e setup.
- `docker-compose.yml` covering PostgreSQL 16 (one DB per service via init script), Redis 7, DynamoDB Local, Zookeeper + Kafka 7.6.1, RabbitMQ 3.13 with management UI, two WireMock 3.9.1 instances for vehicle mocks, all NestJS apps, and the React portal behind Nginx.
- Multi-stage `docker/Dockerfile.nest` and `docker/Dockerfile.vite` shared across apps.
- WireMock mappings for both vehicle mocks at `docker/wiremock/vehicle-{a,b}/mappings/`.
- GitHub Actions CI (`.github/workflows/ci.yml`) running format check, lint, test, build on affected projects; plus `.github/workflows/docker-build.yml` building per-app images on path change.
- `.githooks/pre-push` runs format/lint/test on affected projects; auto-installed via `scripts/install-githooks.js` on `npm install`.
- `.env.example`, `.gitignore`, `.dockerignore`, `.editorconfig`, `.nvmrc` (Node 20).

Phase 0 walking skeleton (2026-05-21 update):

- `credit-simulation-service`: POST `/api/v1/simulations`, outbox `CreditSimulationCreated` (Kafka relay).
- `offer-orchestrator-service`: Kafka consumer + RabbitMQ `RequestBankOffer` per institution queue, catalog eligibility, timeout 1500ms.
- `bank-adapter-vehicle-mock-a/b`: POST `/api/v1/offers/request` → WireMock → normalized offer.
- `offer-ranking-service`: ingest + GET `/api/v1/rankings/:simulationId` (lowest rate).
- `api-gateway`: reverse proxy for foundation + simulations + rankings + auth.
- `identity-service`: POST `/api/v1/auth/login` (JWT skeleton).
- `banker-portal`: login + simulation form + ranked offers table.

## Phase 1 — Foundation services

Goal: persist and govern the core operational entities: banker, institution, product catalog, customer.

| Item | Spec | RF | Status |
| --- | --- | --- | --- |
| Banker Service | TD-0004 | RF01 | Validated (CRUD, block/unblock, eligibility, outbox) |
| Institution Service | TD-0004 | RF02 | Validated (register/list, vault ref) |
| Product Catalog Service | TD-0004 | RF03 | Validated (products, available-for-banker) |
| Customer Service | TD-0004 | RF04 | Validated (tenant isolation) |
| Outbox integration test | TD-0004 | AC-08 | Done (`libs/outbox` in-memory integration spec) |
| API Gateway proxy | TD-0003 | — | Done (foundation + auth + simulations + rankings) |

Phase 1 decisions resolved (ADR-0022–0025): env-based credentials in MVP; plans free/basic/premium; certs CPA-10/AAI/CRECI; CET deferred; outbox cleanup 7d/1000 rows.

Shared libs added: `persistence`, `outbox` (Kafka relay + cleanup), `pii`. Seed script: `scripts/seed-phase1.ts` (`npm run seed:portal`). Local stack: `npm run compose:build` then `npm run compose:up`.

## Phase 2 — Simulation and offers

Goal: deliver the parallel multi-bank simulation and offer flow.

| Item | Spec | RF | Status |
| --- | --- | --- | --- |
| Credit Simulation Service | TD-0001 | RF05 | Validated (POST `/api/v1/simulations`, outbox → Kafka) |
| Offer Orchestrator Service | TD-0001 | RF06 | Validated (Kafka + RabbitMQ, catalog eligibility) |
| Bank Adapter pattern | TD-0001 | RF06 | Validated (vehicle mock A/B + WireMock + queue consumers) |

## Phase 3 — Ranking and proposal

Goal: rank received offers and convert chosen offers into formal proposals.

| Item | Spec | RF | Status |
| --- | --- | --- | --- |
| Offer Ranking Service | TD-0001 | RF07 | Validated (ingest + GET rankings; lowest rate) |
| Proposal Service | TD-0005 | RF08 | Validated (walking skeleton: create, docs, submit, MinIO, portal) |

## Phase 4 — Contract, commission, billing

Goal: close the financial cycle.

| Item | Spec | RF | Status |
| --- | --- | --- | --- |
| Contract Service | TD-0006 | RF09 | **In progress** — `contract-service` + `signature-adapter-mock` scaffold (Kafka `ProposalApproved`, RabbitMQ `RequestSignature`, WireMock signature; ADR-0028) |
| Commission Engine | TD-0007 | RF10 | **Approved** — ready for implementation (gross accrual; distrato deferred; ADR-0030) |
| SaaS Billing and Subscription Service | TD-0008 | RF11 | **Approved** — ready for implementation (`payment-adapter-mock`, BRL, 7-day grace; ADR-0029) |

Phase 4 decisions resolved 2026-05-26 (P4-Q1–P8 → ADR-0028–0030). **Recommended implementation order:** TD-0006 → TD-0007 → TD-0008.

## Phase 5 — CRM, notifications, BI

Goal: extend the platform with operational integrations and analytical visibility.

| Item | Spec | RF | Status |
| --- | --- | --- | --- |
| CRM Integration Service | TD-0009 | RF12 | Specified |
| Notification Service (SMS + WhatsApp) | TD-0010 | RF13 | Specified |
| BI / Analytics Service | TD-0011 | RF14 | Specified |

## Phase 6 — Open Finance

Goal: enrich credit profiles via consent-driven Open Finance integration.

| Item | Spec | RF | Status |
| --- | --- | --- | --- |
| Open Finance Consent Service | TD-0012 | n/a | Specified |
| Customer Profile Service | TD-0012 | n/a | Specified |

## Deferred / parking lot

These items are intentionally not yet specified. They require their own approved spec before implementation.

| Item | Reason |
| --- | --- |
| Audit & Compliance Service detailed spec | Audit consumes events from many services; spec authored after primary services stabilize. |
| Document Service (centralized) | Documents currently referenced from Proposal/Contract services; a centralized service is a future consolidation. |
| Real estate, home equity, consortium, PF/PJ verticals | Deferred until vehicle financing walking skeleton is validated. |
| Cloud deployment (AWS or other) | Deferred until MVP local validation is complete. |
| OpenTelemetry tracing and log aggregation tooling | Operational layer to add after services are functional. |
| Real partner Bank Adapter integrations | Replaces WireMock mocks after commercial agreements are signed. |
| Treasury / payout integration | Commission Service exposes the ledger; payouts are a separate financial integration. |

## Status values

| Status | Meaning |
| --- | --- |
| `Specified` | Spec exists in `docs/claude/specs/` with status `draft` or `approved`. |
| `In Progress` | Implementation has started. |
| `Validated` | Acceptance criteria met; validation evidence recorded. |
| `Released` | Live in production environment (not applicable yet). |
| `Deferred` | Intentionally postponed; no current plan. |
| `Superseded` | Replaced by a newer spec; link in `Notes`. |

## Source-of-truth links

- Functional requirements: `docs/inicial/04-requisitos-funcionais.md`
- Architecture: `docs/claude/ARCHITECTURE.md`
- Decisions (ADRs): `docs/claude/DECISIONS.md`
- Spec index: `docs/claude/specs/INDEX.md`
- Project context: `docs/claude/PROJECT_CONTEXT.md`
- Delivery process: `docs/claude/DELIVERY_PROCESS.md`
- Testing strategy: `docs/claude/TESTING_STRATEGY.md`

## Change log

- 2026-05-21: Created roadmap mapping all six phases to specs TD-0001 through TD-0012 and the walking skeleton TD-0003.
- 2026-05-21: Phase 0 scaffold delivered (Nx workspace + 10 NestJS apps + React portal + 7 libs + Docker Compose + CI/CD assets). Status moved from `Specified` to `In Progress`. Open decisions resolved via defaults documented in `PENDING_DECISIONS.md`.
- 2026-05-22: Aligned roadmap with implementation: `institution-service` in Phase 1; Phase 2/3 simulation/ranking services marked In Progress; local workflow `compose:build` + `compose:up` + `seed:portal`.
- 2026-05-26: Phase 4 specs TD-0006, TD-0007, TD-0008 approved after P4 decisions (ADR-0028–0030).
- 2026-05-26: TD-0006 walking-skeleton implementation started (`contract-service`, `signature-adapter-mock`, portal contract poll).
- 2026-05-26: TD-0013 banker portal product UI — responsive shell, journey wizard, `/arquitetura` demo panel, Kafka UI in compose.
