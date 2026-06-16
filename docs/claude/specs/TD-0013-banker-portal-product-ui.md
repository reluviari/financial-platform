---
spec_id: TD-0013
title: Banker Portal — Product UI and Director Demo Mode
type: technical-design
status: approved
created: 2026-05-26
related_files:
  - docs/claude/specs/TD-0003-walking-skeleton-vehicle-financing.md
  - docs/claude/specs/walking-skeleton-vehicle-financing.md
  - docs/inicial/04-requisitos-funcionais.md
  - docs/claude/ROADMAP.md
---

# TD-0013: Banker Portal — Product UI and Director Demo Mode

## Status

**approved** — implementation authorized 2026-05-26 (responsive product shell + architecture demo).

## Objective

Replace the walking-skeleton single-page portal with a **modern, responsive** React + Vite application suitable for product leadership demos and incremental evolution toward full MVP UX (RF04–RF09 vehicle journey), without Figma or external design files.

## Background

Backend microservices, Kafka domain events, and RabbitMQ commands are validated end-to-end. The current `banker-portal` exposes raw UUIDs and inline styles, which is inadequate for director-level product demos. This spec defines the UI foundation, journey wizard, and live architecture visibility.

## Scope

- Tailwind CSS design tokens and shared UI primitives under `apps/banker-portal/src/shared/`.
- App shell (header, sidebar, responsive layout).
- React Router routes: login, journey wizard (`/jornada`), architecture panel (`/arquitetura`).
- Vehicle financing journey: login → customer → simulation → offers → proposal → contract (existing APIs).
- Client-side journey timeline mapping HTTP steps to Kafka vs RabbitMQ narrative.
- API Gateway `GET /api/v1/demo/health-matrix` and `GET /api/v1/demo/infra-links`.
- Kafka UI service in local Docker Compose (optional link from portal).
- Customer selection via existing customer lookup API (seed document).

## Non-goals

- Figma or pixel-perfect Teddy repo clone (Teddy alignment deferred until repo URL available).
- Commission, billing, CRM, notification, BI screens (TD-0007–TD-0011).
- Real-time Kafka message consumption in the browser.
- Mobile native apps.

## Requirements

| ID | Requirement | RF |
| --- | --- | --- |
| TD-0013-REQ-01 | Portal MUST be responsive (mobile, tablet, desktop). | UX |
| TD-0013-REQ-02 | Primary journey MUST NOT expose raw banker/customer UUIDs in default UI. | RF04 |
| TD-0013-REQ-03 | Correlation ID visible as “ID da jornada” for traceability. | observability |
| TD-0013-REQ-04 | Architecture page MUST show service health and infra links (RabbitMQ, Kafka UI). | — |
| TD-0013-REQ-05 | Journey timeline MUST distinguish Kafka events vs RabbitMQ commands. | ADR split |
| TD-0013-REQ-06 | All API calls via gateway with JWT when authenticated. | security |

## Acceptance criteria

| AC | Criterion |
| --- | --- |
| AC-01 | Login succeeds with seed credentials; user lands on journey wizard. |
| AC-02 | Customer step loads seed customer by document without manual UUID entry. |
| AC-03 | Full vehicle flow completes with business-friendly status labels. |
| AC-04 | `/arquitetura` shows green health for running compose services. |
| AC-05 | Layout usable at 375px viewport width (no horizontal scroll on main content). |
| AC-06 | `nx build banker-portal` and `nx test banker-portal` pass. |

## Constraints

- React 19 + Vite; no new frontend framework.
- Tailwind CSS for styling; minimize additional UI dependencies.
- No secrets in frontend bundle.

## Affected areas

- `apps/banker-portal/`
- `apps/api-gateway/` (demo endpoints)
- `docker-compose.yml` (kafka-ui)
- `docs/claude/specs/INDEX.md`

## Validation plan

- `nx build banker-portal api-gateway`
- `nx test banker-portal`
- Manual: compose up + seed + journey + architecture page

## Risks

| Risk | Mitigation |
| --- | --- |
| Customer list API limited to document lookup | Use seed document; future list endpoint |
| Health matrix from gateway adds latency | Parallel axios with timeout |
| Kafka UI extra compose resource | Optional link; document port 8088 |

## Open questions

1. Teddy repo URL for Phase 2 visual alignment.
2. Whether architecture page should be public without login (currently requires JWT).
