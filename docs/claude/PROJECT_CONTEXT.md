# Project Context

## Product

B2B2C marketplace for credit origination, framed as Credit-as-a-Service / Financial Distribution-as-a-Service. The platform is intended to act as a single digital origination workflow connecting financial institutions, bankers/originators, and end customers.

## Strategic thesis

The product is not a generic marketplace. It is a financial distribution platform that gives bankers autonomy to sell credit products from multiple institutions with traceability, comparison tooling, and commission visibility.

Core value proposition:

| Audience | Value |
| --- | --- |
| Bankers/originators | Move from fragmented/manual bank portals to one digital journey with product variety, offer comparison, proposal tracking, and commission visibility. |
| Financial institutions | Gain qualified distribution at scale without exposing legacy system complexity to the banker journey. |
| End customers | Receive a faster, more transparent, digital borrowing experience through their banker. |
| Platform owner | Monetize through SaaS subscriptions, commissions per closed contract, and operational intelligence. |

## Current repository state

This is a documentation/planning repository. No application source code, package manifest, build tool, test tool, CI/CD workflow, Docker setup, or deployment configuration is currently present.

## Source documents

- `1_PRD.md` — product requirements, MVP scope, metrics, risks, roadmap.
- `2_VISAO_EXECUTIVA.md` — executive/product strategy and business model.
- `3_VISAO_TECNICA.md` — technical architecture vision.
- `4_REQUISITOS_FUNCIONAIS.md` — functional requirements RF01-RF14.
- `5_ARQUITEURA_REFERENCIA.md` — reference architecture and design patterns.
- `6_DIAGRAMA_TEXTUAL.md` — textual architecture/flow diagram.
- `7_ADICIONAL.md` — expanded conceptual and architectural notes.

## Users and actors

| Actor | Purpose |
| --- | --- |
| Banker/originator | Primary user; simulates, compares, originates, and tracks credit products for customers. Needs autonomy, product variety, and commission tracking. |
| End customer | Borrower; needs a transparent, quick, digital experience to obtain credit. |
| Financial institution | Product supplier such as bank, fintech, or insurer; needs high-quality lead distribution and secure integration. |
| Internal commercial team | Manages growth, partnerships, commercial agreements, and contract performance. |
| Backoffice/operations | Handles support, audit, operational follow-up, and problem resolution. |
| SRE/tech team | Ensures availability, security, performance, observability, and incident response. |

## MVP scope

The MVP covers five product verticals:

| Vertical | Intended audience / scope |
| --- | --- |
| Vehicle financing | Car dealers and specialized bankers; vehicle and CPF/CNPJ-driven simulations. |
| Real estate credit | Real estate agents and specialized brokers; PF/PJ credit with real estate guarantees. |
| Home equity | Property-collateralized credit with lower rates and longer terms. |
| Consortium | Vehicle, real estate, and service consortium products. |
| PF/PJ credit | Personal and business loans, including payroll-linked/consignado and working capital where applicable. |

Access to products is not universal. Banker eligibility depends on profile, certifications, and specific commercial agreements.

Requirements RF01-RF14 cover management, credit journey, financial operations, integrations, notifications, and BI.

## Business model

| Revenue stream | Description |
| --- | --- |
| SaaS monthly fee | Paid by bankers for platform access. |
| Commission / performance revenue | Variable revenue based on product type, institution, and contract value. |

## Success metrics

Product and business:

- Total Volume of Credit (TVC) / GMV.
- Conversion rate from simulation to proposal and contract.
- Active bankers.
- Reduced time to contract.
- Banker onboarding time.

Technology and operations:

- API uptime / 99.9% availability target.
- Bank integration error rate.
- P95 latency.
- API latency under 200ms once code exists.
- Offer display in roughly 2 seconds.
- Test coverage above 80% once code exists.

## Market references from briefing

These references are strategic benchmarks, not implementation evidence:

| Reference | Relevance |
| --- | --- |
| Teddy Open Finance | Benchmark for credit bridge positioning and end-to-end digital credit origination. |
| Franq | Benchmark for independent/personal banker model, product marketplace, and SaaS monthly fee. |
| Creditas | Benchmark for collateralized credit ecosystem, partner portal, and originator training. |
| PicPay/BX Blue | Benchmark for strategic movement into guaranteed/payroll-linked credit. |
| Grafeno | Benchmark for white-label financial platform positioning. |

## Constraints

- Do not invent implementation stack or commands.
- Preserve traceability to RF01-RF14 where practical.
- Treat LGPD, auditability, tenancy isolation, consent, encryption of sensitive data, and PII masking as requirements.
- Keep Kafka for domain events and RabbitMQ for operational commands unless the architecture rationale is explicitly revisited.
- Preserve database-per-service ownership and partner-specific Bank Adapter isolation.
