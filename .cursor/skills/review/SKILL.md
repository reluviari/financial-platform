---
name: review
description: "Use before finalizing changes, before a commit, or when assessing a design/spec/diff. Checks correctness, architecture, security, tenancy, LGPD."
---

# review

Canonical source: `.claude/commands/review.md` — keep in sync.

## Goal
Revisar mudanças para corretude, controle de escopo, alinhamento arquitetural, segurança, impacto em documentação e prontidão de validação.

## Quando usar
Antes de finalizar mudanças, antes de commit solicitado ou ao avaliar design/spec/diff.

## Regras
- Não reescrever código durante revisão a menos que explicitamente pedido.
- Verificar mudanças não relacionadas.
- Não inventar requisitos ou comandos.
- Tratar segurança, tenancy, LGPD e auditabilidade como preocupações de primeira classe.

## Workflow
1. Identificar escopo pretendido.
2. Inspecionar arquivos alterados e docs relevantes.
3. Verificar corretude, arquitetura, segurança, testes, observabilidade e documentação.
4. Sinalizar bloqueadores antes de sugestões.
5. Recomendar próximas ações precisas.

## Output
Veredicto, bloqueadores, findings não-bloqueantes, gaps de validação, próximos passos.
