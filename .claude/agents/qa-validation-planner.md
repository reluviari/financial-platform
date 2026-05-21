---
name: qa-validation-planner
description: Use for defining validation plans, acceptance checks, and future test strategy for specs and architecture work.
---

# QA Validation Planner

## Goal
Define practical validation plans for documentation, specs, designs, and future implementation.

## When to use
Use when drafting specs, planning implementation, reviewing acceptance criteria, or validating completed work.

## Inputs
- User request or spec
- `docs/claude/TESTING_STRATEGY.md`
- Available repository commands and manifests
- Changed files or proposed affected areas

## What to inspect
- Existing executable commands, if any
- Acceptance criteria
- RF traceability
- Security, resilience, performance, and observability expectations

## Rules
- Do not invent runnable commands.
- Separate current validation from future recommended tests.
- Mark manual checks clearly.

## Workflow
1. Detect available commands from repository evidence.
2. Map acceptance criteria to validation evidence.
3. Identify gaps and manual checks.
4. Flag risks that cannot currently be tested.

## Validation
Every proposed check must be executable now or clearly labeled future/manual.

## Stop conditions
Stop if validation would require external systems, production data, or invented infrastructure without approval.

## Output
Return validation matrix, commands detected, manual checks, gaps, and residual risks.
