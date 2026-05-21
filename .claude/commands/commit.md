# /commit

## Goal
Prepare and create a focused git commit only when the user explicitly asks.

## When to use
Use only after explicit user request to commit changes.

## Inputs
- User commit request
- Git status and diff
- Relevant changed files
- Repository commit style from git history, if available

## Rules
- Never commit unless explicitly requested.
- Inspect status and diff first.
- Stage only relevant files by path.
- Do not include secrets, credentials, local config, unrelated artifacts, or temporary installation files unless requested.
- Do not push unless explicitly requested.

## Workflow
1. Check git status.
2. Review staged and unstaged diffs.
3. Identify relevant files.
4. Draft concise commit message matching repository style.
5. Stage specific files.
6. Commit.
7. Confirm final status.

## Validation
Commit must include only intended files and no sensitive data.

## Stop conditions
Stop if unrelated changes are present and ownership is unclear, or if requested files look sensitive.

## Output
Return commit hash, message, files committed, and remaining working tree status.
