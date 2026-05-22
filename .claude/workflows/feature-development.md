# Feature Development Workflow

## Goal
Deliver a scoped feature through requirements, design, implementation, validation, and review.

## When to use
Use for new user-facing or system capabilities in the credit origination marketplace.

## Required context
- User request or approved spec
- Relevant RF IDs from `docs/inicial/04-requisitos-funcionais.md`
- Product and architecture docs
- Available validation commands

## Rules
- Create or update a spec for non-trivial features.
- Do not invent product behavior, stack, commands, URLs, or infrastructure.
- Preserve RF traceability where practical.
- Stop before auth, billing, schema, public API, deployment, or broad architecture changes without approval.

## Workflow
1. Classify feature and map to RF IDs.
2. Draft/approve spec.
3. Plan affected services, data, events, commands, and validation.
4. Implement only approved scope.
5. Validate acceptance criteria.
6. Review security, tenancy, compliance, observability, and documentation.

## Validation
Use real commands when available. Include manual/spec validation when code does not yet exist.

## Stop conditions
Stop if scope is ambiguous, spec is unapproved, validation is missing, or the change exceeds non-goals.

## Output
Return spec path, scope, files changed, validation evidence, RF traceability, risks, and next step.
