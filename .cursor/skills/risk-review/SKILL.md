---
name: risk-review
description: "Use for non-trivial features, architecture decisions, integrations, security-sensitive changes, and release reviews. Identifies risks with LGPD, PII, tenant isolation, external integrations, financial data."
---

# risk-review

Canonical source: `.claude/skills/risk-review.md` — keep in sync.

## Goal
Identificar riscos e mitigações para specs, designs e mudanças.

## Regras
- Tratar LGPD, PII, isolamento de tenant, auditabilidade, auth, billing, integrações externas e dados financeiros como áreas de alto risco.
- Não minimizar validação faltando.
- Não inventar mitigações que não são implementáveis ou evidenciadas.

## Procedure
1. Identificar atores, dados, sistemas e workflows afetados.
2. Classificar riscos por impacto e probabilidade.
3. Definir mitigações e evidência de validação.
4. Sinalizar gates de aprovação.

## Output
Lista de riscos, mitigações, gates de aprovação, riscos residuais.
