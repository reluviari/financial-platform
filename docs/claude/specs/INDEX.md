# Spec Index

This index lists every technical-design spec under `docs/claude/specs/` and links each to its functional requirements (RF), roadmap phase, and ADRs.

## Conventions

| Field | Meaning |
| --- | --- |
| Spec ID | `TD-NNNN` for technical-design specs |
| Status | `draft` (specified but not approved), `approved` (ready for implementation), `validated` (implementation complete), `deferred`, `superseded` |
| Phase | Roadmap phase (1 through 6) |
| RF refs | Functional requirements from `docs/inicial/04-requisitos-funcionais.md` |

## Active specs

| Spec ID | Title | Phase | RF refs | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| FS-0001 | Vehicle Offers Feature | 1+2 | RF04, RF05, RF06, RF07 | draft | Product-facing feature spec for initial SSD bootstrap; references TD-0001 and TD-0003 |
| TD-0001 | Credit Offer Orchestration Technical Design | 2 | RF05, RF06, RF07 | draft | Originally `credit-offer-orchestration-technical-design.md` |
| TD-0002 | Infrastructure Stack and Monorepo Foundation | foundation | n/a | draft | Defines Nx, React+Vite, NestJS, PostgreSQL, DynamoDB, Redis, Docker Compose |
| TD-0003 | Walking Skeleton — Vehicle Financing Simulation Flow | 1+2 | RF01, RF04, RF05, RF06, RF07 | draft | First scaffolding sprint scope |
| TD-0004 | Foundation Services — Banker, Institution, Product Catalog, Customer | 1 | RF01, RF02, RF03, RF04 | draft | |
| TD-0005 | Proposal Service | 3 | RF08 | draft | |
| TD-0006 | Contract Service | 4 | RF09 | approved | ADR-0028 |
| TD-0007 | Commission Engine | 4 | RF10 | approved | ADR-0030 |
| TD-0008 | SaaS Billing and Subscription Service | 4 | RF11 | approved | ADR-0029 |
| TD-0009 | CRM Integration Service | 5 | RF12 | draft | |
| TD-0010 | Notification Service — SMS and WhatsApp | 5 | RF13 | draft | WhatsApp added per ADR-0019 |
| TD-0011 | BI / Analytics Service | 5 | RF14 | draft | Data Warehouse output per ADR-0020 |
| TD-0012 | Open Finance Consent and Customer Profile Enrichment | 6 | n/a (post-RF14) | draft | Includes Customer Profile Service |
| TD-0013 | Banker Portal — Product UI and Director Demo Mode | 1–4 | RF04–RF09 (vehicle) | approved | Responsive shell, journey wizard, architecture panel |

## RF coverage matrix

| RF | Capability | Spec(s) |
| --- | --- | --- |
| RF01 | Banker management | TD-0004, TD-0003 |
| RF02 | Financial institution management | TD-0004 |
| RF03 | Product catalog | TD-0004 |
| RF04 | End customer management | TD-0004, TD-0003, FS-0001 |
| RF05 | Credit simulation | TD-0001, TD-0003, FS-0001 |
| RF06 | Offer lookup (parallel partner consultation) | TD-0001, TD-0003, FS-0001 |
| RF07 | Offer ranking | TD-0001, TD-0003, FS-0001 |
| RF08 | Proposal creation | TD-0005 |
| RF09 | Contract completion | TD-0006 |
| RF10 | Commission engine | TD-0007 |
| RF11 | SaaS billing/subscription | TD-0008 |
| RF12 | CRM integration | TD-0009 |
| RF13 | SMS and WhatsApp notification | TD-0010 |
| RF14 | BI/Analytics | TD-0011 |
| Open Finance | Consent and customer profile enrichment | TD-0012 |

## Templates

| File | Purpose |
| --- | --- |
| `feature-spec.md` | Reusable template for product feature specs |
| `bugfix-spec.md` | Reusable template for bugfix specs |
| `technical-design-spec.md` | Reusable template for technical design specs |

## Spec lifecycle

1. Author the spec with status `draft`.
2. Review against source documents, RF traceability, and ADRs.
3. Change status to `approved` after user approval.
4. Implementation follows.
5. Change status to `validated` after acceptance criteria are met and validation evidence is recorded.
6. Specs that are no longer applicable should be `superseded` (with link to replacement) or `deferred`.
