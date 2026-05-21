# Refactor Workflow

## Goal
Improve internal structure without changing product behavior.

## When to use
Use for code organization, duplication reduction, dependency direction, or boundary cleanup after implementation code exists.

## Required context
- Requested refactor scope
- Existing tests and behavior contracts
- Relevant source files and specs
- Architecture constraints

## Rules
- Do not refactor without clear scope.
- Do not change behavior, APIs, schemas, auth, billing, or deployment config unless separately approved.
- Preserve observable behavior and RF traceability.
- Prefer small reversible changes.

## Workflow
1. Define current behavior and protected contracts.
2. Inspect relevant files and tests.
3. Identify minimal structural changes.
4. Implement incrementally.
5. Run tests and review diffs.
6. Document residual risks.

## Validation
Existing tests should pass. Add characterization tests before refactoring behavior-sensitive code when needed.

## Stop conditions
Stop if behavior is not protected, tests are absent for risky code, or requested changes become feature work.

## Output
Return refactor scope, unchanged behavior evidence, files changed, validation, and risks.
