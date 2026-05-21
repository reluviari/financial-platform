# Risk Review

## Goal
Identify risks and mitigations for specs, designs, and changes.

## When to use
Use for non-trivial features, architecture decisions, integrations, security-sensitive changes, and release reviews.

## Inputs
- Request, spec, design, or diff
- Affected areas
- Validation plan
- Known constraints

## Rules
- Treat LGPD, PII, tenant isolation, auditability, auth, billing, external integrations, and financial data as high-risk areas.
- Do not downplay missing validation.
- Do not invent mitigations that are not implementable or evidenced.

## Procedure
1. Identify affected actors, data, systems, and workflows.
2. Classify risks by impact and likelihood.
3. Define mitigations and validation evidence.
4. Flag approval gates.

## Validation
Each risk needs a mitigation, owner/decision, validation check, or explicit acceptance.

## Stop conditions
Stop if critical risks lack mitigation or approval.

## Output
Return risk list, mitigations, approval gates, and residual risks.
