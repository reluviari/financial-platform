# Decisions

This file records project decisions evidenced by the current planning documents and user-provided briefing. Add dated ADRs or links when concrete implementation decisions are made.

## Current decisions from repository evidence

| Decision | Evidence | Rationale |
| --- | --- | --- |
| Frame the product as Credit-as-a-Service / Financial Distribution-as-a-Service, not a generic marketplace | User briefing, `1_PRD.md`, `2_VISAO_EXECUTIVA.md`, `7_ADICIONAL.md` | The core thesis is banker autonomy, qualified financial distribution, traceability, and monetization through SaaS plus commissions. |
| Use an event-driven microservices architecture | `1_PRD.md`, `3_VISAO_TECNICA.md`, `5_ARQUITEURA_REFERENCIA.md`, `6_DIAGRAMA_TEXTUAL.md`, user briefing | Supports scale, resilience, and domain-oriented service ownership. |
| Separate Kafka and RabbitMQ responsibilities | `3_VISAO_TECNICA.md`, `5_ARQUITEURA_REFERENCIA.md`, user briefing | Kafka stores domain facts and fan-out events; RabbitMQ handles operational commands, retries, and DLQs. |
| Use Transactional Outbox for critical event publication | `1_PRD.md`, `3_VISAO_TECNICA.md`, `5_ARQUITEURA_REFERENCIA.md`, user briefing | Prevents losing domain events after successful database writes. |
| Use one Bank Adapter service per institution | `3_VISAO_TECNICA.md`, `5_ARQUITEURA_REFERENCIA.md`, user briefing | Isolates partner-specific protocols, payloads, auth, SLAs, raw responses, and failures. |
| Use parallel bank lookups with timeout and partial results | `3_VISAO_TECNICA.md`, `5_ARQUITEURA_REFERENCIA.md`, user briefing | Avoids blocking bankers on slow or unavailable partners. |
| Preserve database-per-service ownership | `CLAUDE.md`, `7_ADICIONAL.md`, user briefing | Avoids cross-service database coupling and supports service autonomy. |
| Use polyglot persistence by data nature | `7_ADICIONAL.md`, user briefing | SQL fits ACID-sensitive financial data; Redis/NoSQL/object storage may fit temporary, flexible, or high-volume data. |
| Treat LGPD, consent, PII masking, encryption of sensitive data, and auditability as requirements | `1_PRD.md`, `3_VISAO_TECNICA.md`, `5_ARQUITEURA_REFERENCIA.md`, `7_ADICIONAL.md`, user briefing | Product handles sensitive financial and personal data. |
| Product access depends on banker eligibility | User briefing | Not every banker can access every product; access depends on profile, certifications, and commercial agreements. |
| Use RF01-RF14 as functional requirement identifiers | `4_REQUISITOS_FUNCIONAIS.md` | Enables traceability across specs, implementation, tests, and review. |

## Open decisions

- Concrete programming languages and frameworks.
- Package manager and repository layout.
- API style and schema governance.
- Event schema format and compatibility policy.
- Tenancy enforcement implementation details.
- Product eligibility model for banker profile, certifications, and commercial agreements.
- Initial product vertical for implementation.
- Initial partner institutions and adapter targets.
- Ranking tie-breakers and behavior for incomplete offer data.
- Timeout targets for partner offer requests.
- PII field catalog and masking/encryption policy by data surface.
- Open Finance consent-state model.
- CI/CD platform and deployment topology.
- Observability tooling.
- Test strategy by service type once code exists.
