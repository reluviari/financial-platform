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

This repository now includes Phase 0 / Phase 1 scaffolding for the platform: an Nx + TypeScript workspace with NestJS services, a React + Vite banker portal, shared libraries, Docker Compose local infrastructure, and GitHub Actions CI. Treat documentation, ADRs, specs, and current code together as evidence; verify implementation details in code before claiming runtime completeness.

## Source documents

- `docs/inicial/01-prd.md` — product requirements, MVP scope, metrics, risks, roadmap.
- `docs/inicial/02-visao-executiva.md` — executive/product strategy and business model.
- `docs/inicial/03-visao-tecnica.md` — technical architecture vision.
- `docs/inicial/04-requisitos-funcionais.md` — functional requirements RF01-RF14.
- `docs/inicial/05-arquitetura-referencia.md` — reference architecture and design patterns.
- `docs/inicial/06-diagrama-textual.md` — textual architecture/flow diagram.
- `docs/inicial/07-adicional.md` — expanded conceptual and architectural notes.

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

Requirements RF01-RF14 cover management, credit journey, financial operations, integrations, notifications, and BI:

| RF | Capability | Spec coverage |
| --- | --- | --- |
| RF01 | Banker management | TD-0004 |
| RF02 | Financial institution management | TD-0004 |
| RF03 | Product catalog | TD-0004 |
| RF04 | End customer management | TD-0004 |
| RF05 | Credit simulation | TD-0001, TD-0003 |
| RF06 | Offer lookup | TD-0001, TD-0003 |
| RF07 | Offer ranking | TD-0001, TD-0003 |
| RF08 | Proposal creation | TD-0005 |
| RF09 | Contract completion | TD-0006 |
| RF10 | Commission engine | TD-0007 |
| RF11 | SaaS billing/subscription | TD-0008 |
| RF12 | CRM integration | TD-0009 |
| RF13 | SMS and WhatsApp notification | TD-0010 |
| RF14 | BI/Analytics | TD-0011 |
| Open Finance | Consent and customer profile enrichment | TD-0012 |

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
| ACME Open Finance | Benchmark for credit bridge positioning and end-to-end digital credit origination. |
| Franq | Benchmark for independent/personal banker model, product marketplace, and SaaS monthly fee. |
| Creditas | Benchmark for collateralized credit ecosystem, partner portal, and originator training. |
| PicPay/BX Blue | Benchmark for strategic movement into guaranteed/payroll-linked credit. |
| Grafeno | Benchmark for white-label financial platform positioning. |

## Constraints

- Use current repository evidence for implementation stack and commands; do not invent missing runtime behavior.
- Preserve traceability to RF01-RF14 where practical.
- Treat LGPD, auditability, tenancy isolation, consent, encryption of sensitive data, and PII masking as requirements.
- Keep Kafka for domain events and RabbitMQ for operational commands unless the architecture rationale is explicitly revisited.
- Preserve database-per-service ownership and partner-specific Bank Adapter isolation.
