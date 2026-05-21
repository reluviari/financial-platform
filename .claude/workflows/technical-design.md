# Technical Design Workflow

## Goal
Create an evidence-backed technical design before implementation.

## When to use
Use for service boundaries, messaging, data ownership, partner adapters, tenancy, observability, security, or delivery architecture.

## Required context
- Design question or problem statement
- Source product/architecture docs
- Existing specs and decisions
- Constraints and approval requirements

## Rules
- Do not implement during design.
- Do not invent stack, commands, URLs, infrastructure, or product rules.
- Preserve Kafka/RabbitMQ split unless explicitly reconsidered.
- Include approval gates for risky changes.

## Workflow
1. Define objective and non-goals.
2. Gather repository evidence.
3. Identify options and trade-offs.
4. Recommend a design with assumptions and risks.
5. Define validation and rollout considerations.
6. Capture open decisions.

## Validation
Design must trace to evidence and explain assumptions.

## Stop conditions
Stop if requirements are ambiguous or the design would decide stack, deployment, auth, schema, or public APIs without approval.

## Output
Return design summary, options, recommendation, affected areas, risks, validation plan, and open questions.
