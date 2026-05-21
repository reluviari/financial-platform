# /spec

## Goal
Create or refine a durable spec that becomes the source of truth for non-trivial feature, bugfix, or technical design work.

## When to use
Use when a request has durable requirements, acceptance criteria, risks, non-goals, or implementation constraints.

## Inputs
- User request, issue, bug report, feature idea, or technical decision
- Existing spec, if one exists
- Relevant source docs, especially RF01-RF14 when applicable
- Known constraints, non-goals, risks, and validation expectations

## Rules
- Do not implement during `/spec`.
- Do not invent product behavior, business rules, commands, URLs, infrastructure, or acceptance criteria.
- Store durable specs under `docs/claude/specs/`.
- Preserve RF traceability where practical.
- Mark assumptions and open questions clearly.

## Workflow
1. Classify the request as feature, bugfix, technical design, or mixed.
2. Read relevant docs and existing specs.
3. Draft or update the closest spec template.
4. Define scope, non-goals, requirements, acceptance criteria, risks, and validation.
5. Run a gap analysis for ambiguity and untestable criteria.
6. Stop for approval before implementation.

## Validation
Confirm the spec is evidence-backed, testable, scoped, and free of invented facts.

## Stop conditions
Stop if the objective is unclear, acceptance criteria require invented behavior, or high-risk areas lack constraints.

## Output
Return spec type, path, status, requirements summary, acceptance criteria, risks, validation plan, assumptions, and open questions.
