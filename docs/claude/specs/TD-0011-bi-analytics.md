---
spec_id: TD-0011
title: BI / Analytics Service
type: technical-design
status: draft
created: 2026-05-21
phase: 5
rf_refs:
  - RF14
decision_refs:
  - ADR-0002
  - ADR-0008
  - ADR-0014
  - ADR-0020
related_files:
  - docs/claude/specs/TD-0006-contract-service.md
  - docs/claude/specs/TD-0007-commission-engine.md
  - docs/claude/specs/TD-0008-saas-billing-service.md
  - docs/inicial/04-requisitos-funcionais.md
---

# TD-0011: BI / Analytics Service

## Summary

Define the BI/Analytics Service responsible for consuming domain events and producing aggregated artifacts in a Data Warehouse on a 30-minute cadence to support executive and operational dashboards covering TVC, conversion funnel, and per-banker and per-product performance.

## Problem / request

RF14 requires BI data delivery every 30 minutes covering Total Volume of Credit (TVC), conversion funnel, and per-banker and per-product performance. ADR-0020 confirmed the destination is a Data Warehouse (concrete product TBD). Without a dedicated service, analytical aggregation would couple to transactional services and degrade their performance.

## Goals

- Consume relevant Kafka domain events.
- Produce aggregated views (TVC, funnel stages, banker/product performance).
- Deliver aggregated artifacts to the Data Warehouse on a 30-minute cadence.
- Provide read-only query APIs or Data Warehouse views for the executive dashboard.
- Maintain freshness and lag metrics.

## Non-goals

- This service does not provide real-time dashboards (those use Prometheus/Grafana for technical metrics).
- This service does not modify domain entities.
- This service does not implement raw event archival; that is owned by Audit Service.
- This service does not select the concrete Data Warehouse product (deferred decision under ADR-0020).
- This service does not implement ML or predictive analytics in MVP.

## Service responsibilities

Owns: aggregation jobs, sync state, lag metrics, output dataset definitions.

Consumes:
- All relevant domain events: `BankerCreated`, `CreditSimulationCreated`, `OfferReceived`, `ProposalCreated`, `ProposalSubmitted`, `ProposalStatusChanged`, `ContractCreated`, `ContractSigned`, `ContractStatusChanged`, `CommissionAccrued`, `InvoicePaid`, `SubscriptionDefaulted`.

Outputs (to Data Warehouse):
- Conversion funnel: simulations → proposals → contracts.
- TVC aggregates: by day, week, month, banker, product, institution.
- Banker performance: per banker totals and time series.
- Product/institution performance.
- SaaS metrics: MRR, churn, default rate.

## Requirements

| ID | Requirement | RF | Source |
| --- | --- | --- | --- |
| TD-0011-REQ-01 | The service consumes domain events from Kafka and produces aggregated outputs at a 30-minute cadence. | RF14 | RF14 |
| TD-0011-REQ-02 | Output destination is a Data Warehouse; the concrete product is selected in a later approved spec. | ADR-0020 | architecture decision |
| TD-0011-REQ-03 | Aggregations must be reproducible from event history (idempotent rebuild from a watermark). | audit docs | reproducibility |
| TD-0011-REQ-04 | The service exposes Prometheus metrics for ingestion lag, processing latency, and output write rate. | ADR-0014 | observability docs |
| TD-0011-REQ-05 | The service must not block or slow down transactional services; it must be a downstream consumer only. | RF14; resilience docs | architecture docs |
| TD-0011-REQ-06 | PII fields are aggregated or hashed; raw PII is not persisted in BI outputs unless legally required and consent-based. | LGPD/PII docs | security docs |
| TD-0011-REQ-07 | Output schemas are versioned; consumers reference schema versions. | data integrity | reproducibility |
| TD-0011-REQ-08 | A late or replayed event window must be supported (for example, replay last 7 days from Kafka offsets). | resilience docs | distributed-systems requirement |
| TD-0011-REQ-09 | Tenant isolation: per-banker outputs respect tenant boundaries when exposed via API. | security docs | multi-tenant rule |
| TD-0011-REQ-10 | A correlation id is preserved in event ingestion logs for traceability against transactional flows. | ADR-0014 | observability docs |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| `AC-TD-0011-01` | Domain events are consumed and persisted into staging within minutes of emission. |
| `AC-TD-0011-02` | Aggregated outputs are written to the Data Warehouse at the 30-minute cadence. |
| `AC-TD-0011-03` | Idempotent rebuild from a watermark produces the same aggregated outputs. |
| `AC-TD-0011-04` | Prometheus metrics expose ingestion lag, processing latency, and output write rate. |
| `AC-TD-0011-05` | PII handling is verified: outputs do not expose raw CPF, CNPJ, phone, or message content. |
| `AC-TD-0011-06` | Late event window replay produces correct adjusted aggregates. |
| `AC-TD-0011-07` | Tenant isolation tests pass on per-banker output APIs. |

## Constraints

1. Consumer-only against Kafka.
2. No direct writes to transactional databases.
3. Outputs go to a Data Warehouse, not to PostgreSQL or DynamoDB primary stores.
4. PII must be aggregated or hashed in outputs.
5. Reproducibility from Kafka offsets is mandatory.

## Affected areas

| Area | Impact |
| --- | --- |
| `apps/bi-analytics-service/` | New NestJS service (or alternative runtime if approved later) |
| Data Warehouse | New target environment (product TBD) |
| Kafka | Consumer group with replay capability |
| Executive dashboard | Consumer of Data Warehouse outputs (separate spec when implemented) |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Aggregation drift from late events. | Wrong dashboards. | Watermark-based reprocessing window. |
| Data Warehouse product selection delayed. | BI delivery delayed. | Stage outputs in a portable format (Parquet on S3) until product is chosen. |
| PII appears in outputs. | LGPD violation. | Aggregate or hash PII; review schemas before approval. |
| Coupling to transactional databases for backfill. | Pressure on financial core. | Use Kafka replay; never query transactional databases for backfill. |
| Reprocessing causes downstream double-counting. | Wrong totals. | Idempotent aggregation keyed by (entity, time bucket) with upsert semantics. |

## Validation plan

Future implementation validation:

1. Unit tests on aggregation correctness and reproducibility.
2. Integration tests on Kafka consumption with replay.
3. End-to-end tests producing a known fixture set of events and verifying expected outputs.
4. Performance tests on cadence under realistic event volume.
5. PII handling tests against output schemas.

## Open questions

Blocking before implementation:

1. Which Data Warehouse product (Redshift, BigQuery, Snowflake, Athena over S3, or other)?
2. What are the exact dashboard metrics required by the executive team beyond TVC and funnel?
3. What retention window is required for raw event ingestion before aggregation?

Non-blocking:

1. Self-service analytics for bankers.
2. ML/predictive analytics integration.
3. Cohort analysis tooling.

## Change log

- 2026-05-21: Created TD-0011 covering RF14 BI/Analytics Service with Data Warehouse output per ADR-0020.
