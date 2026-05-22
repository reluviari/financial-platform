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
- For documentation-only changes, use inspection/layout validation when executable checks are unnecessary.

## Workflow
1. Detect available commands from `package.json`, `nx.json`, project configs, and CI.
2. Prefer targeted Nx project checks or CI-style affected checks when sufficient.
3. For broad validation, consider `npm run format:check`, `npm run lint`, `npm run test`, and `npm run build`.
4. Run checks if available and safe for the requested scope.
5. Record output and failures.
6. If no relevant command applies, document manual validation.

## Validation
Report exact commands run or state why executable checks were not applicable.

## Stop conditions
Stop if checks require missing dependencies, credentials, production systems, or unsafe side effects.

## Output
Return commands detected, commands run, results, failures, and remaining validation gaps.
