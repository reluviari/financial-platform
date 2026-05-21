# /update-context

## Goal
Refresh Claude workspace context when repository facts change.

## When to use
Use after adding a real application stack, commands, CI/CD, docs, service structure, or architectural decision.

## Inputs
- Current repository files
- Source documents
- New manifests, scripts, workflows, or docs
- Existing `CLAUDE.md` and `docs/claude/` files

## Rules
- Preserve source-of-truth project docs.
- Do not invent commands, URLs, stack, infrastructure, or product facts.
- Reconcile `CLAUDE.md` instead of replacing it blindly.
- Keep generated workspace docs under `docs/claude/`.

## Workflow
1. Inspect repository structure and new evidence.
2. Detect stack and commands from files.
3. Update `CLAUDE.md` and relevant `docs/claude/` files.
4. Update testing/delivery guidance if executable commands now exist.
5. Validate consistency.

## Validation
Confirm updated context matches repository evidence and avoids duplicate or conflicting instructions.

## Stop conditions
Stop if product-owned documentation would need changes without request or evidence is ambiguous.

## Output
Return files updated, evidence used, assumptions, commands detected, and open questions.
