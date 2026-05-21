# Technical Design Spec

## Status

Draft

## Objective

Describe the technical decision, design, or architecture outcome this spec must define.

## Background

Capture relevant context and evidence from source documents, existing architecture, constraints, and user-provided goals.

Map to RF01-RF14 where practical.

## Scope

List what the design covers.

## Non-goals

List decisions, implementation work, or architecture areas intentionally excluded.

## Requirements

Describe functional, non-functional, operational, security, compliance, data, and observability requirements for the design.

## Acceptance criteria

Define observable conditions that make the design ready for implementation or review.

## Constraints

List architecture, stack, compatibility, security, performance, compliance, timeline, or delivery constraints.

For this project, explicitly consider:

- event-driven microservices and domain boundaries;
- Kafka for domain events and RabbitMQ for operational commands;
- Transactional Outbox for critical state changes;
- database-per-service ownership;
- Bank Adapter isolation;
- tenant isolation, LGPD, consent, PII masking, and auditability;
- correlation IDs and structured logs.

## Affected areas

List expected services, APIs, events, queues, data stores, docs, tests, workflows, or operational areas affected by the design.

## Validation plan

Define design review checks, proof-of-concept boundaries if applicable, future tests, manual review, and release readiness checks.

Do not invent executable commands; if no commands exist, mark validation as manual/future.

## Risks and mitigations

List known risks and how to reduce or monitor them.

## Open questions

List questions that must be answered before implementation.

## Implementation notes

Add optional technical guidance. Do not include unapproved broad implementation steps or speculative stack choices.

## Change log

- 2026-05-21: Created as reusable template during Claude Workflow Kit installation.
