# Delivery Process

## Status

The repository has Phase 0 / Phase 1 scaffolding with an Nx + TypeScript workspace, Docker Compose local stack, and GitHub Actions CI. There is no evidenced production release or deployment process yet.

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

Repository-evidenced commands from `package.json` and CI:

| Command | Purpose |
| --- | --- |
| `npm run format:check` | Check formatting. |
| `npm run lint` | Run Nx lint targets. |
| `npm run test` | Run Nx test targets. |
| `npm run build` | Run Nx build targets. |
| `npm run compose:build` | Build/start the local Docker Compose stack via script. |
| `npm run compose:up` | Start the local Docker Compose stack via script. |
| `npm run seed:phase1` / `npm run seed:portal` | Seed local Phase 1 / portal data. |
| `npm run dev:portal` | Serve the banker portal. |

CI runs `npx nx format:check`, `npx nx affected -t lint`, `npx nx affected -t test --ci --code-coverage`, and `npx nx affected -t build`.

Do not run Docker Compose, seed scripts, deployment, migration, or external-service-affecting commands without considering side effects and getting approval when appropriate.

