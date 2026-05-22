---
name: validation-plan
description: "Use when drafting specs, planning implementation, validating changes, or reviewing release readiness. Defines how work will be checked against requirements and ACs."
---

# validation-plan

Canonical source: `.claude/skills/validation-plan.md` — keep in sync.

## Goal
Definir como o trabalho será verificado contra requisitos e ACs.

## Regras
- Não inventar comandos executáveis.
- Separar checks atuais de checks futuros recomendados.
- Evitar checks externos ou que afetam produção sem aprovação.

## Procedure
1. Detectar comandos e evidências disponíveis.
2. Mapear cada critério para um check.
3. Identificar passos de revisão manual.
4. Marcar checks bloqueados e dependências faltando.

## Output
Matriz de validação, comandos, checks manuais, checks bloqueados, gaps residuais.
