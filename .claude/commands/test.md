# /test

## Goal
Run or plan validation using commands evidenced by the repository.

## When to use
Use after implementation, before review/commit, or when checking spec acceptance criteria.

## Inputs
- User request or spec
- Changed files
- Available manifests, scripts, Makefiles, Docker/Compose files, or CI workflows

## Rules
- Do not invent commands.
- Detect commands from repository evidence before running.
- Do not run production-affecting, destructive, migration, deployment, or external-service commands without approval.
- For documentation-only changes, use inspection/layout validation.

## Workflow
1. Detect available commands.
2. Select relevant safe checks.
3. Run checks if available and approved.
4. Record output and failures.
5. If no commands exist, document manual validation.

## Validation
Report exact commands run or state that no executable commands are defined.

## Stop conditions
Stop if checks require missing dependencies, credentials, production systems, or unsafe side effects.

## Output
Return commands detected, commands run, results, failures, and remaining validation gaps.
