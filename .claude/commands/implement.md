# /implement

## Goal
Implement an approved, scoped change without unrelated refactoring or invented behavior.

## When to use
Use when the user explicitly asks to implement and the work is small or already approved.

## Inputs
- Approved request or plan
- Relevant source files
- Existing docs/specs
- Validation expectations

## Rules
- Read files before editing.
- Do not implement features from ambiguous requirements.
- Do not change auth, schemas, billing, deployment, public APIs, or architecture broadly without approval.
- Do not invent commands or dependencies.
- Keep changes scoped.

## Workflow
1. Confirm scope and affected files.
2. Inspect relevant files.
3. Make minimal changes.
4. Update tests/docs only where required.
5. Run available validation.
6. Review diff for unrelated changes.

## Validation
Use real repository commands when available. If none exist, state that validation is file inspection only.

## Stop conditions
Stop if requirements are ambiguous, validation cannot be defined, or implementation exceeds approved scope.

## Output
Return summary, files changed, validation performed, risks, and next step.
