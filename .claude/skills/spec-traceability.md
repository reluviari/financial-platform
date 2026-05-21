# Spec Traceability

## Goal
Trace requirements from source documents and specs to implementation, tests, and validation evidence.

## When to use
Use during spec drafting, implementation planning, validation, review, and release checks.

## Inputs
- Source RF IDs or product requirements
- Spec path
- Changed files or proposed affected areas
- Validation results

## Rules
- Preserve RF01-RF14 traceability where practical.
- Do not claim traceability without evidence.
- Mark unmapped requirements and orphan changes.

## Procedure
1. List relevant RF IDs and spec requirements.
2. Map each requirement to affected files/design elements.
3. Map each acceptance criterion to validation evidence.
4. Identify unmapped requirements and unrelated changes.

## Validation
Each traceability row must include evidence or a gap.

## Stop conditions
Stop if critical requirements cannot be mapped or changed files are outside approved scope.

## Output
Return traceability matrix, gaps, orphan changes, and recommended next steps.
