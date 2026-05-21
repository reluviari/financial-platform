# /validate-spec

## Goal
Validate completed or proposed work against a spec's requirements, acceptance criteria, constraints, and validation plan.

## When to use
Use before reporting completion of spec-driven work or when reviewing whether a spec is ready for implementation.

## Inputs
- Spec path
- Changed files or proposed design
- Available commands
- Validation evidence

## Rules
- Do not invent validation commands.
- Separate passed, failed, blocked, and not-applicable criteria.
- Check scope and non-goals, not only tests.
- Flag missing RF traceability where applicable.

## Workflow
1. Read the spec.
2. List requirements and acceptance criteria.
3. Map each item to evidence.
4. Run available checks or record why they cannot run.
5. Identify deviations, gaps, and residual risks.

## Validation
Every pass must cite evidence. Every blocked item must explain the missing dependency or decision.

## Stop conditions
Stop if the spec is missing, inconsistent, or validation would require unsafe external access.

## Output
Return verdict, criteria matrix, commands/checks run, gaps, risks, and recommended next action.
