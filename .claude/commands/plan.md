# /plan

## Goal
Create a scoped plan for repository work before editing files or making implementation decisions.

## When to use
Use for non-trivial changes, architecture decisions, broad documentation updates, or any work that needs approval before execution.

## Inputs
- User request
- Relevant source documents and specs
- Current repository files
- Known constraints, risks, and validation expectations

## Rules
- Inspect relevant files before planning.
- Do not invent commands, stack, URLs, infrastructure, or business rules.
- Prefer specs for durable requirements.
- Stop for approval before risky, broad, or destructive changes.

## Workflow
1. Clarify objective and scope.
2. Read relevant docs/specs/files.
3. Identify assumptions, unknowns, and risks.
4. List affected files and validation approach.
5. Propose incremental steps.

## Validation
Plan must be evidence-backed and include validation that can actually be run or clearly mark future/manual checks.

## Stop conditions
Stop if requirements are unclear, validation is impossible, or the plan touches auth, schemas, billing, deployment, public APIs, or destructive actions without approval.

## Output
Return objective, scope, steps, affected files, validation, risks, assumptions, and approval needs.
