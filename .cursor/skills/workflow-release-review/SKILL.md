---
name: workflow-release-review
description: "Use before merging/releasing implementation work or finalizing a major documentation/spec milestone. Assesses release readiness: security, tenancy, LGPD, RF traceability."
---

# workflow-release-review

Canonical source: `.claude/workflows/release-review.md` — keep in sync.

## Goal
Avaliar prontidão para release ou milestone de entrega.

## Contexto necessário
- Escopo do release
- Specs, arquivos alterados e evidência de validação
- Resultados de CI/testes disponíveis, se houver
- Riscos conhecidos e notas de rollback/mitigação

## Regras
- Não aprovar release baseado em validação faltando ou inventada.
- Verificar segurança, tenancy, LGPD, observabilidade e traceabilidade RF.
- Parar antes de deploy, publicação ou ações que impactam produção sem aprovação.

## Workflow
1. Identificar escopo e não-objetivos do release.
2. Mapear mudanças para specs/RF IDs.
3. Revisar testes/checks e gaps.
4. Verificar prontidão operacional, segurança, conformidade e documentação.
5. Identificar bloqueadores e riscos residuais.
6. Recomendar release, hold ou prontidão parcial.

## Output
Veredicto, bloqueadores, evidência de validação, riscos, necessidades de mitigação, próximos passos.
