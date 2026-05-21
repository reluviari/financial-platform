# Acceptance Criteria

## Goal
Make requirements observable and testable.

## When to use
Use while drafting specs, planning validation, or reviewing readiness.

## Inputs
- Requirements
- User request
- Source docs and RF IDs
- Known validation methods

## Rules
- Criteria must be observable.
- Do not invent expected behavior.
- Include security, tenancy, compliance, resilience, performance, and observability criteria when relevant.

## Procedure
1. Convert each requirement into one or more observable outcomes.
2. Define pass/fail evidence.
3. Mark manual vs automated validation.
4. Identify untestable or ambiguous requirements.

## Validation
Each criterion must have a validation method or an open question.

## Stop conditions
Stop if criteria depend on unknown business rules or unavailable external systems.

## Output
Return acceptance criteria, validation method, and gaps.
