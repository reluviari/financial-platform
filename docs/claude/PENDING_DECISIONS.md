# Pending Decisions

This file tracks decisions that are pending answer from the user, organized by phase. As decisions are answered, they are converted to ADRs in `docs/claude/DECISIONS.md` and removed from this file.

The agent must consult this file before scaffolding or implementing each phase, ask the listed questions, and update the file with answers and ADR references.

## Status legend

| Status | Meaning |
| --- | --- |
| `pending` | Not yet asked |
| `asked` | Asked, awaiting user answer |
| `answered` | Answered; ADR pending or written |
| `resolved` | ADR written; entry can be archived |

---

## Phase 0 — Infrastructure and walking skeleton

User skipped the question set on 2026-05-21; agent proceeded with proposed defaults. These are tentative defaults; user may revisit any of them by raising a new ADR before implementation freezes.

| ID | Question | Status | Default applied | ADR |
| --- | --- | --- | --- | --- |
| P0-Q1 | Node.js LTS version | resolved (default) | Node 20 LTS | logged in this file |
| P0-Q2 | Package manager | resolved (default) | npm | logged in this file |
| P0-Q3 | Mock vehicle institution names | resolved (default) | `BancoVeicA` and `BancoVeicB` (fictitious) | logged in this file |
| P0-Q4 | Offer Orchestrator timeout (walking skeleton) | resolved (default) | 1500 ms | logged in this file |
| P0-Q5 | Default seed banker credentials | resolved (default) | `admin@platform.com` / `password123` | logged in this file |
| P0-Q6 | JSON logger library | resolved (default) | Pino (via `nestjs-pino`) | logged in this file |
| P0-Q7 | Frontend port | resolved (default) | 5173 (Vite default) | logged in this file |
| P0-Q8 | API Gateway external port | resolved (default) | 3000 | logged in this file |
| P0-Q9 | PostgreSQL strategy | resolved (default) | Shared container, one database per service | logged in this file |
| P0-Q10 | Initial seed data scope | resolved (default) | Minimal: 1 admin banker, 2 vehicle products, 2 mock institutions | logged in this file |

---

## Phase 1 — Foundation services

Resolved on 2026-05-21 by user selection.

| ID | Question | Status | Answer | ADR |
| --- | --- | --- | --- | --- |
| P1-Q1 | Vault product for partner credentials | resolved | `.env` / env vars in dev-MVP; AWS Secrets Manager when deploying to AWS | ADR-0022 |
| P1-Q2 | Banker plans at launch | resolved | 3 tiers: **free** (vehicle only), **basic** (+ PF/PJ), **premium** (all MVP verticals) | ADR-0023 |
| P1-Q3 | Certification taxonomy | resolved | **CPA-10** (general), **AAI** (investments), **CRECI** (real estate); each product requires ≥1 cert | ADR-0024 |
| P1-Q4 | CET formula reference | resolved | Deferred — catalog stores rate/term/value ranges only in MVP | logged in TD-0004 |
| P1-Q5 | Outbox retention/cleanup | resolved | Delete published rows after **7 days**; cleanup job batches of **1000** | ADR-0025 |

---

## Phase 2 — Simulation and offers

| ID | Question | Status | Default proposed | Answer | ADR |
| --- | --- | --- | --- | --- | --- |
| P2-Q1 | Production timeout target per institution (likely below 1500 ms once real partners are integrated)? | pending | — | — | — |
| P2-Q2 | Minimum offer fields beyond rate, term, monthly payment, institution name? | pending | — | — | — |
| P2-Q3 | Tie-breaker rule when offers have equal rate? | pending | — | — | — |
| P2-Q4 | Behavior when zero offers return within timeout (show empty state, retry, fallback)? | pending | — | — | — |
| P2-Q5 | Event schema format for Kafka topics (Avro, JSON Schema, Protobuf)? | pending | — | — | — |

---

## Phase 3 — Ranking and proposal

| ID | Question | Status | Default proposed | Answer | ADR |
| --- | --- | --- | --- | --- | --- |
| P3-Q1 | Object storage for proposal documents — MinIO (local) and S3 (production), or another? | pending | — | — | — |
| P3-Q2 | Required document checklist per product vertical? | pending | — | — | — |
| P3-Q3 | Webhook vs polling for partner status updates per institution? | pending | — | — | — |
| P3-Q4 | Document expiration and re-upload policy? | pending | — | — | — |
| P3-Q5 | Ranking criterion for "highest banker commission" — gross or net of platform fee? | pending | — | — | — |

---

## Phase 4 — Contract, commission, billing

| ID | Question | Status | Default proposed | Answer | ADR |
| --- | --- | --- | --- | --- | --- |
| P4-Q1 | Digital signature provider (Clicksign, ZapSign, DocuSign, other)? | pending | — | — | — |
| P4-Q2 | Wet signature fallback rules and recording method? | pending | — | — | — |
| P4-Q3 | Payment gateway for SaaS billing (Stripe, Asaas, Iugu, Pagar.me, other)? | pending | — | — | — |
| P4-Q4 | Grace period before SaaS default (days)? | pending | — | — | — |
| P4-Q5 | Currency support — BRL only or multi-currency? | pending | — | — | — |
| P4-Q6 | Commission rule precedence (banker override > agreement > default), confirmed by commercial team? | pending | — | — | — |
| P4-Q7 | Platform fee/deduction policy on commissions? | pending | — | — | — |
| P4-Q8 | Distrato (cancellation after signing) financial impact on commission? | pending | — | — | — |

---

## Phase 5 — CRM, notifications, BI

| ID | Question | Status | Default proposed | Answer | ADR |
| --- | --- | --- | --- | --- | --- |
| P5-Q1 | CRM provider (HubSpot, Salesforce, RD Station, Pipedrive, other)? | pending | — | — | — |
| P5-Q2 | SMS provider (Twilio, Zenvia, Total Voice, other)? | pending | — | — | — |
| P5-Q3 | WhatsApp Business API provider (Meta direct, Twilio, Zenvia, 360dialog, other)? | pending | — | — | — |
| P5-Q4 | Data Warehouse product (Redshift, BigQuery, Snowflake, Athena+S3, other)? | pending | — | — | — |
| P5-Q5 | Notification template seed for MVP (which messages, languages)? | pending | — | — | — |
| P5-Q6 | DynamoDB retention window for notification delivery records? | pending | — | — | — |
| P5-Q7 | CRM record types required (contacts, deals, custom objects)? | pending | — | — | — |
| P5-Q8 | Executive dashboard metrics beyond TVC and funnel? | pending | — | — | — |

---

## Phase 6 — Open Finance

| ID | Question | Status | Default proposed | Answer | ADR |
| --- | --- | --- | --- | --- | --- |
| P6-Q1 | Direct Open Finance participant or integration via aggregator (Belvo, Pluggy, Klavi, other)? | pending | — | — | — |
| P6-Q2 | Allowed scopes and purposes at MVP launch? | pending | — | — | — |
| P6-Q3 | KMS product for encryption-at-rest of enriched profile data? | pending | — | — | — |
| P6-Q4 | Consent expiry window and renewal communication channel? | pending | — | — | — |

---

## Cross-cutting / operational decisions

| ID | Question | Status | Default proposed | Answer | ADR |
| --- | --- | --- | --- | --- | --- |
| OP-Q1 | Cloud target for production (AWS, GCP, Azure, Render+Vercel like teddy)? | pending | — | — | — |
| OP-Q2 | OpenTelemetry tracing collector and log aggregation platform? | pending | — | — | — |
| OP-Q3 | Secret management for production (cloud-native vs HashiCorp Vault)? | pending | — | — | — |
| OP-Q4 | Backup, retention, and disaster recovery policy per data store? | pending | — | — | — |
| OP-Q5 | Audit Service detailed spec scheduling? | pending | — | — | — |

---

## Change log

- 2026-05-21: Created tracker. Phase 0 questions marked as `asked` with proposed defaults; awaiting user answers before scaffolding.
- 2026-05-21: Phase 1 questions P1-Q1–P1-Q5 resolved by user; ADR-0022–ADR-0025 recorded. Foundation services implementation started.
