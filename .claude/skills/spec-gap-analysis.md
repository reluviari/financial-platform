# Spec Gap Analysis

## Goal
Find ambiguity, missing requirements, conflicts, untestable criteria, and unsupported assumptions in a spec.

## When to use
Use before approving a spec or before implementation.

## Inputs
- Spec draft
- Source docs and RF IDs
- User-provided context
- Validation plan

## Rules
- Do not fill gaps by inventing facts.
- Distinguish blockers from non-blocking improvements.
- Check non-goals and constraints as carefully as requirements.

## Procedure
1. Review objective, scope, non-goals, and requirements.
2. Check acceptance criteria for testability.
3. Compare claims against source evidence.
4. Identify missing security, tenancy, compliance, observability, and validation coverage.
5. List questions needed for approval.

## Validation
Every gap must cite the affected spec section and why it matters.

## Stop conditions
Stop approval if blockers remain.

## Output
Return blockers, non-blocking gaps, assumptions, questions, and readiness verdict.
