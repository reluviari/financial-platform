# /implement-spec

## Goal
Implement work from an approved spec while preserving traceability from requirements to changed files and validation.

## When to use
Use after a spec under `docs/claude/specs/` is approved or the user explicitly authorizes implementation.

## Inputs
- Approved spec path
- Relevant source files
- Acceptance criteria and validation plan
- Approval notes or constraints

## Rules
- Do not implement from a draft, ambiguous, or conflicting spec without explicit authorization.
- Do not exceed spec scope or non-goals.
- Preserve RF traceability where practical.
- Do not invent commands, stack, infrastructure, URLs, or product behavior.

## Workflow
1. Read the approved spec.
2. Map requirements to affected files.
3. Plan scoped implementation steps.
4. Implement incrementally.
5. Update tests/docs where required by the spec.
6. Validate against each acceptance criterion.
7. Record deviations or unresolved gaps.

## Validation
Run the spec validation plan with real commands if available. If commands do not exist, document manual/file-inspection evidence.

## Stop conditions
Stop if spec status is not approved, acceptance criteria are untestable, or implementation would touch risky areas without approval.

## Output
Return spec path/status, requirements implemented, files changed, validation evidence, deviations, risks, and next step.
