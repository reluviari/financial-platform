# Delivery Process

## Status

The repository is in planning/documentation stage. No release, deployment, or CI/CD process is implemented yet.

## Working model

For non-trivial work:

1. Use source documents, the user briefing, and existing specs as context.
2. Create or update a spec under `docs/claude/specs/`.
3. Preserve traceability to RF01-RF14 where practical.
4. Identify scope, non-goals, constraints, risks, validation, and open decisions.
5. Stop for approval before implementation or risky changes.
6. Implement only within approved scope.
7. Validate against the spec and available commands.
8. Review traceability, security, tenancy, compliance, product eligibility, and observability impacts.

## Approval gates

Explicit approval is required before:

- implementation from a draft or ambiguous spec;
- broad architecture changes;
- deleting or renaming user-owned files;
- adding dependencies or selecting a concrete stack;
- changing auth, authorization, billing, schemas, public APIs, or deployment configuration;
- changing product eligibility behavior for banker profile, certifications, or commercial agreements;
- running destructive, publishing, migration, production-affecting, or external-service commands.

## Roadmap phases from briefing

| Phase | Focus |
| --- | --- |
| Foundation | Identity, banker management, and platform base. |
| Simulations | Bank adapter integrations for vehicle and real estate credit. |
| Proposals | Ranking engine and proposal submission. |
| Financial cycle | Contract finalization and commission engine. |
| Intelligence | BI, CRM integration, and SMS alerts. |
| Open Finance | Consent-driven enrichment of credit profiles with shared customer data. |

## Release readiness once code exists

A release should have:

- approved scope and traceability to requirements/specs;
- passing automated checks;
- documented validation evidence;
- security and tenant isolation review;
- LGPD, PII masking, encryption, consent, and auditability review for sensitive flows;
- product eligibility review when banker access to products is affected;
- rollback or mitigation plan for risky changes;
- observability coverage for correlation IDs, logs, metrics, and traces;
- residual risks documented.

## Current commands

No executable delivery commands are currently defined.
