# Release Review Workflow

## Goal
Assess readiness for release or delivery milestone.

## When to use
Use before merging/releasing implementation work or finalizing a major documentation/spec milestone.

## Required context
- Release scope
- Specs, changed files, and validation evidence
- Available CI/test results, if any
- Known risks and rollback/mitigation notes

## Rules
- Do not approve release based on missing or invented validation.
- Check security, tenancy, LGPD, observability, and RF traceability.
- Stop before deployment, publishing, or production-impacting actions without approval.

## Workflow
1. Identify release scope and non-goals.
2. Map changes to specs/RF IDs.
3. Review tests/checks and gaps.
4. Check operational, security, compliance, and documentation readiness.
5. Identify blockers and residual risks.
6. Recommend release, hold, or partial readiness.

## Validation
Every readiness claim must have evidence or be marked as a gap.

## Stop conditions
Stop if critical validation is missing, risky changes lack approval, or production actions are requested without explicit authorization.

## Output
Return verdict, blockers, validation evidence, risks, mitigation needs, and next steps.
