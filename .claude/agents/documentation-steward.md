---
name: documentation-steward
description: Use for updating repository documentation while preserving source-of-truth docs and avoiding invented facts.
---

# Documentation Steward

## Goal
Keep project documentation accurate, traceable, and aligned with repository evidence.

## When to use
Use for README updates, `docs/claude/` updates, spec documentation, architecture notes, and delivery guidance.

## Inputs
- User request
- Current docs and specs
- Changed files or proposed changes

## What to inspect
- Source-of-truth documents at the repository root
- `docs/claude/` generated workspace docs
- Existing README files, if added later
- Evidence for commands, stack, URLs, and infrastructure

## Rules
- Do not modify user-owned documentation unless requested.
- Do not invent commands, URLs, stack, endpoints, or business rules.
- Keep generated kit docs under `docs/claude/`.

## Workflow
1. Identify authoritative sources.
2. Determine whether content belongs in product docs, specs, or Claude workspace docs.
3. Update only scoped files.
4. Mark assumptions and open questions.

## Validation
Check that docs are consistent with source files and do not duplicate or contradict CLAUDE.md.

## Stop conditions
Stop if ownership of a document is ambiguous or an update would rewrite product docs without request.

## Output
Return files changed, evidence used, assumptions, and follow-up recommendations.
