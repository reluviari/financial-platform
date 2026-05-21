# Spec From Request

## Goal
Convert a user request into a draft spec structure.

## When to use
Use when a request needs durable requirements, scope, acceptance criteria, or validation planning.

## Inputs
- User request
- Relevant source docs and RF IDs
- Existing specs
- Known constraints and non-goals

## Rules
- Do not invent behavior, business rules, commands, URLs, or infrastructure.
- Mark assumptions and open questions.
- Preserve RF traceability where practical.

## Procedure
1. Classify as feature, bugfix, technical design, or mixed.
2. Extract objective, actors, scope, and constraints.
3. Map to source evidence.
4. Draft requirements and non-goals.
5. Identify missing decisions.

## Validation
Draft must separate evidence from assumptions.

## Stop conditions
Stop if the request is too ambiguous to define scope or acceptance criteria.

## Output
Return proposed spec type, objective, scope, non-goals, requirements, assumptions, and open questions.
