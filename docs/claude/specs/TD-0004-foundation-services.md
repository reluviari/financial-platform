---
spec_id: TD-0004
title: Foundation Services — Banker, Institution, Product Catalog, Customer
type: technical-design
status: draft
created: 2026-05-21
phase: 1
rf_refs:
  - RF01
  - RF02
  - RF03
  - RF04
decision_refs:
  - ADR-0005
  - ADR-0008
  - ADR-0009
  - ADR-0012
  - ADR-0014
  - ADR-0022
  - ADR-0023
  - ADR-0024
  - ADR-0025
related_files:
  - docs/claude/DECISIONS.md
  - docs/claude/ARCHITECTURE.md
  - docs/claude/specs/infrastructure-stack-technical-design.md
  - docs/claude/specs/walking-skeleton-vehicle-financing.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0004: Foundation Services — Banker, Institution, Product Catalog, Customer

## Summary

Define the four foundation services that own the core operational entities of the marketplace: banker (originator), financial institution, product catalog, and end customer. These services back the simulation, proposal, and contract flows downstream and enforce the multi-tenant isolation and product eligibility rules central to the platform.

## Problem / request

The simulation flow (TD-0001, TD-0003) and all downstream flows depend on stable foundation entities for bankers, institutions, products, and end customers. Without these services modeled and persisted, no other service can enforce eligibility, multi-tenant boundaries, or commercial agreement rules. RF01 and RF03 are partially scoped in the walking skeleton; RF02 and RF04 are missing from the user's feature mapping and need explicit specification.

## Goals

- Define the responsibilities and data ownership of `banker-service`, `institution-service`, `product-catalog-service`, and `customer-service`.
- Establish the eligibility model joining banker profile, institution agreements, and product rules.
- Establish the customer entity required by simulation and proposal flows.
- Persist all four entities in PostgreSQL via TypeORM under database-per-service ownership.
- Emit domain events when entity state changes affect downstream services.

## Non-goals

- This spec does not implement Open Finance customer profile enrichment (covered in TD-0012).
- This spec does not define proposal, contract, commission, or billing logic (covered in TD-0005 through TD-0008).
- This spec does not define real partner credentials or institution onboarding workflow detail beyond entity persistence.
- This spec does not implement detailed certification verification flows; the certification model is captured but third-party verification is deferred.

## Service responsibilities

### Banker Service (RF01)

Owns: banker profile, plan reference, status (active, blocked, suspended), commission overrides, certification records, eligibility flags.

Emits: `BankerCreated`, `BankerUpdated`, `BankerStatusChanged`, `BankerEligibilityChanged`.

Operations:
- Create banker with email, document, profile (admin or operational), and initial plan reference.
- Block or unblock banker access (for example, due to billing default flagged by Billing Service).
- Update commission overrides per banker per product or institution.
- Record certifications and expiry dates.
- Expose banker eligibility data to Product Catalog and Offer Orchestrator via API or event subscription.

### Institution Service (RF02)

Owns: institution registration, partner credentials reference (vault path, not raw secret), product offering matrix, SLA targets, commercial agreement records, status.

Emits: `InstitutionRegistered`, `InstitutionStatusChanged`, `InstitutionAgreementUpdated`.

Operations:
- Register a partner institution with name, document, contact, and the products it can offer.
- Manage commercial agreements: revenue share, base commission, exclusive products.
- Reference partner API credentials by vault path; raw credentials are not stored in the service database.
- Activate or deactivate institutions globally without deleting historical references.
- Expose institution metadata (SLA target, supported products) to the Bank Adapter and Offer Orchestrator services.

### Product Catalog Service (RF03)

Owns: product definitions (rate ranges, term ranges, value ranges, fee structure, CET formula reference), product-to-institution mapping, product eligibility rules.

Emits: `ProductCreated`, `ProductUpdated`, `ProductActivated`, `ProductDeactivated`.

Operations:
- Define products (vehicle financing, real estate, home equity, consortium, PF/PJ credit) with their parameters.
- Link a product to one or more institutions and define the offering window (active dates).
- Define eligibility rules: required banker certifications, required commercial agreement type, allowed banker plans.
- Resolve "products available to banker X" queries used by the Offer Orchestrator before dispatching `RequestBankOffer`.

### Customer Service (RF04)

Owns: end customer entity, document (CPF for PF, CNPJ for PJ), basic profile (name, contact, type), banker association (for tenant isolation), audit timestamps.

Emits: `CustomerCreated`, `CustomerUpdated`.

Operations:
- Register a customer linked to one banker (tenant isolation primary key).
- Look up an existing customer by document scoped to the banker's tenant.
- Provide customer reference identifiers to Credit Simulation, Proposal, and Contract services.
- Open Finance enrichment fields are not stored here; they live in the Customer Profile Service defined in TD-0012.

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0004-REQ-01 | Banker Service must persist banker entities in PostgreSQL with at minimum: id, email, document, profile, plan reference, status, certifications, and commission overrides. | RF01 | user briefing; ADR-0009 |
| TD-0004-REQ-02 | Banker Service must publish a domain event when a banker status changes so dependent services can react (for example, blocking access to the portal). | RF01 | architecture docs |
| TD-0004-REQ-03 | Banker Service must expose an authoritative API for resolving "is banker X eligible for product Y" used by Product Catalog and Offer Orchestrator. | RF01; RF03; RF06 | architecture docs |
| TD-0004-REQ-04 | Institution Service must persist institutions with at minimum: id, name, document, status, supported products, commercial agreement metadata, and a vault reference for partner credentials. Raw credentials must never be stored in the service database. | RF02; security docs | user briefing |
| TD-0004-REQ-05 | Institution Service must publish events when an institution becomes active or inactive so the Offer Orchestrator can dynamically include or exclude partners. | RF02 | architecture docs |
| TD-0004-REQ-06 | Product Catalog Service must persist product definitions with rate range, term range, value range, fee structure, CET formula reference, eligibility rules, and product-to-institution mapping. | RF03 | RF03; user briefing |
| TD-0004-REQ-07 | Product Catalog Service must resolve "products available to banker X" considering banker certifications, commercial agreements, and product status. | RF03; RF06 | user briefing on eligibility |
| TD-0004-REQ-08 | Customer Service must persist customer entities with document (CPF or CNPJ), type (PF or PJ), name, contact, and a banker association that enforces tenant isolation. | RF04 | RF04; security docs |
| TD-0004-REQ-09 | Customer Service must reject access from any banker to a customer that is not associated with that banker's tenant. | RF04; security docs | multi-tenant authorization |
| TD-0004-REQ-10 | All four services must use TypeORM migrations for schema management and own their PostgreSQL databases. | ADR-0005; ADR-0012 | infrastructure spec |
| TD-0004-REQ-11 | All four services must expose `/healthz`, `/metrics`, and emit structured JSON logs with correlation ID and PII redaction. | ADR-0014 | observability docs |
| TD-0004-REQ-12 | Sensitive fields (CPF, CNPJ, email, phone) must never appear unmasked in logs, traces, or DLQ payloads. | LGPD/PII docs | security docs |
| TD-0004-REQ-13 | Banker, institution, product, and customer state changes must use Transactional Outbox when publishing Kafka events. | ADR-0003 | architecture docs |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0004-01` | A banker can be created, updated, blocked, and unblocked through the Banker Service API; events are published for each transition. |
| `AC-TD-0004-02` | An institution can be registered with credential vault references; raw credentials are absent from the service database. |
| `AC-TD-0004-03` | A product can be linked to one or more institutions and queried by banker eligibility; Offer Orchestrator uses this query before dispatching offer requests. |
| `AC-TD-0004-04` | A customer is always associated with one banker and is invisible to other bankers. |
| `AC-TD-0004-05` | Each service has its own PostgreSQL database and runs TypeORM migrations from a clean state without errors. |
| `AC-TD-0004-06` | Each service exposes `/healthz` and `/metrics` and emits structured JSON logs with correlation ID. |
| `AC-TD-0004-07` | PII fields (CPF, CNPJ, email, phone) are masked in logs and DLQs. |
| `AC-TD-0004-08` | Outbox publication is verified by an integration test that crashes the service after DB commit and asserts the event is still published on restart. |

## Constraints

1. No service may read another foundation service's database directly (ADR-0005).
2. Tenant isolation is enforced at every API and event consumer that handles banker-scoped data.
3. Credentials, secrets, and partner API keys live in a vault; service databases store only references.
4. Open Finance enrichment data is out of scope; TD-0012 owns it.
5. Eligibility rules are versioned with the product; changing a rule requires a new product version.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/banker-service/` | Full implementation per RF01 |
| `apps/institution-service/` | Full implementation per RF02 (Phase 1; outside TD-0003 walking-skeleton scope) |
| `apps/product-catalog-service/` | Full implementation per RF03 |
| `apps/customer-service/` | Full implementation per RF04 |
| `libs/domain-types/` | Banker, Institution, Product, Customer interfaces |
| `libs/event-schemas/` | New domain event types for foundation entities |
| Identity Service | Consumes banker status events to deny tokens for blocked bankers |
| Offer Orchestrator | Consumes banker eligibility and active institutions for filtering |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Eligibility rules become coupled across all three foundation services. | Hard to change product rules without breaking adjacent services. | Define eligibility evaluation as a single query exposed by Product Catalog; downstream services call it instead of duplicating logic. |
| Customer entity is shared across bankers by accident. | Tenant isolation breach. | Make `bankerId` mandatory on every Customer query; reject queries without tenant context. |
| Partner credentials leak via institution records. | Compliance breach. | Store only vault references; lint and reject any field name matching credential patterns in entity schemas. |
| Banker certification expiry is not enforced at offer dispatch time. | Banker originates a product without valid certification. | Eligibility query checks expiry timestamps; cache invalidation events fire on expiry. |
| Outbox tables grow unbounded. | Database bloat. | Define a retention/cleanup policy for confirmed outbox rows in a follow-up operational spec. |

## Validation plan

Documentation validation now:

1. Confirm RF01-RF04 are mapped to requirements in this spec.
2. Confirm no service shares data stores with another (ADR-0005).
3. Confirm tenant isolation, PII masking, and credential vault reference rules are present.

Future implementation validation:

1. Unit tests on entity invariants and authorization rules.
2. Integration tests on event publication via Outbox.
3. Contract tests on inter-service eligibility queries.
4. Security tests on tenant isolation between bankers.
5. Migration tests on a clean PostgreSQL database per service.

## Open questions

Resolved (2026-05-21):

1. Vault: env vars in dev/MVP; AWS Secrets Manager in production (ADR-0022).
2. Certifications: CPA-10, AAI, CRECI; per-vertical defaults in `libs/domain-types` (ADR-0024).
3. Plans: free / basic / premium with vertical mapping (ADR-0023).
4. CET formula: deferred in MVP (rate/term/value ranges only).
5. Outbox cleanup: 7 days, batches of 1000 (ADR-0025).

Remaining non-blocking:

1. Product version history retention policy.
2. Third-party certification verification integrations.

## Change log

- 2026-05-21: Created TD-0004 covering RF01, RF02, RF03, RF04 as the foundation phase spec.
