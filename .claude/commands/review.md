# /review

## Goal
Review changes for correctness, scope control, architecture alignment, security, documentation impact, and validation readiness.

## When to use
Use before finalizing changes, before a requested commit, or when assessing a design/spec/diff.

## Inputs
- User request or spec
- Changed files or proposed diff
- Relevant docs and available validation commands

## Rules
- Do not rewrite code during review unless explicitly asked.
- Check for unrelated changes.
- Do not invent requirements or commands.
- Treat security, tenancy, LGPD, and auditability as first-class concerns.

## Workflow
1. Identify intended scope.
2. Inspect changed files and relevant docs.
3. Check correctness, architecture, security, tests, observability, and documentation.
4. Flag blockers before suggestions.
5. Recommend precise next actions.

## Validation
Findings must cite files, specs, docs, or explicit assumptions.

## Stop conditions
Stop if diff context is unavailable or the review would require external systems without approval.

## Output
Return verdict, blockers, non-blocking findings, validation gaps, and recommended next steps.
