# Validation Plan

## Goal
Define how work will be checked against requirements and acceptance criteria.

## When to use
Use when drafting specs, planning implementation, validating changes, or reviewing release readiness.

## Inputs
- Requirements and acceptance criteria
- Changed or affected areas
- Available repository commands
- Manual review needs

## Rules
- Do not invent executable commands.
- Separate current checks from future recommended checks.
- Avoid external or production-affecting checks without approval.

## Procedure
1. Detect available commands and evidence.
2. Map each criterion to a check.
3. Identify manual review steps.
4. Mark blocked checks and missing dependencies.

## Validation
Every criterion must map to automated, manual, or blocked validation.

## Stop conditions
Stop if validation would require unsafe access, missing credentials, production systems, or invented infrastructure.

## Output
Return validation matrix, commands, manual checks, blocked checks, and residual gaps.
