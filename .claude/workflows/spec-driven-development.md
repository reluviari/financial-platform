# Spec-Driven Development Workflow

## Goal
Deliver non-trivial work through an approved spec that acts as the source of truth for planning, implementation, validation, and review.

## When to use
Use for features, bugfixes, technical designs, or risky changes where requirements, acceptance criteria, constraints, and validation need to persist.

## Required context
- User request, issue, bug report, or design problem
- Existing spec under `docs/claude/specs/`, if one exists
- Relevant source docs and RF IDs
- Expected validation path

## Rules
- Specify before implementing when requirements are non-trivial.
- Treat specs as contracts, not application scaffolding.
- Do not invent product behavior, business rules, commands, URLs, or infrastructure.
- Maintain traceability from requirements to implementation and validation.
- Stop before risky or destructive changes without explicit approval.

## Workflow
1. Capture and classify the request.
2. Create or update the spec with `/spec`.
3. Use gap analysis for ambiguity, conflicts, missing criteria, and validation gaps.
4. Resolve open questions and approval gates.
5. Get explicit approval before implementation.
6. Implement with `/implement-spec` in scoped increments.
7. Validate with `/validate-spec`.
8. Review traceability and residual risks.
9. Commit only if requested.

## Validation
Confirm objective, scope, non-goals, requirements, acceptance criteria, risks, validation plan, and evidence are complete.

## Stop conditions
Stop if the spec is draft, ambiguous, internally inconsistent, untestable, or implementation would exceed scope.

## Output
Return spec path/status, approved scope, traceability summary, validation evidence, unresolved gaps, risks, and next action.
