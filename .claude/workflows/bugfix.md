# Bugfix Workflow

## Goal
Diagnose and fix a defect without expanding scope or introducing unrelated changes.

## When to use
Use when a bug, inconsistency, failing test, or incorrect behavior is reported.

## Required context
- Bug report or reproduction steps
- Expected and actual behavior
- Relevant files, docs, logs, or specs
- Available validation commands

## Rules
- Reproduce or understand before fixing.
- Do not refactor unrelated code.
- Do not invent expected behavior; use docs/specs/user context.
- Create a bugfix spec when the fix is non-trivial or durable.

## Workflow
1. Capture expected vs actual behavior.
2. Inspect relevant files and evidence.
3. Identify root cause.
4. Plan minimal fix and validation.
5. Implement scoped change.
6. Run targeted checks.
7. Review regression risk.

## Validation
Validate the failing behavior and any adjacent acceptance criteria.

## Stop conditions
Stop if expected behavior is unclear, reproduction is impossible and assumptions would drive the fix, or the fix touches risky areas without approval.

## Output
Return root cause, files changed, validation, regression risk, and next step.
