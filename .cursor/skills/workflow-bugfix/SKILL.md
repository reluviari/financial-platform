---
name: workflow-bugfix
description: "Use when a bug, inconsistency, failing test, or incorrect behavior is reported. Diagnose → minimal fix → validate → regression check."
---

# workflow-bugfix

Canonical source: `.claude/workflows/bugfix.md` — keep in sync.

## Goal
Diagnosticar e corrigir defeito sem expandir escopo ou introduzir mudanças não relacionadas.

## Contexto necessário
- Relatório de bug ou passos de reprodução
- Comportamento esperado e atual
- Arquivos relevantes, docs, logs ou specs
- Comandos de validação disponíveis

## Regras
- Reproduzir ou entender antes de corrigir.
- Não refatorar código não relacionado.
- Não inventar comportamento esperado; usar docs/specs/contexto do usuário.
- Criar spec de bugfix quando a correção é não-trivial ou durável.

## Workflow
1. Capturar comportamento esperado vs atual.
2. Inspecionar arquivos e evidências relevantes.
3. Identificar causa raiz.
4. Planejar correção mínima e validação.
5. Implementar mudança com escopo.
6. Executar checks direcionados.
7. Revisar risco de regressão.

## Output
Causa raiz, arquivos alterados, validação, risco de regressão, próximo passo.
