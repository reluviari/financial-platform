---
name: plan
description: "Use when scoping a non-trivial task before editing: lists affected files, risks, approval gates. Use for architecture decisions, broad changes, or anything needing approval."
---

# plan

Canonical source: `.claude/commands/plan.md` — keep in sync.

## Goal
Criar um plano com escopo para trabalho no repositório antes de editar arquivos ou tomar decisões de implementação.

## Quando usar
Para mudanças não-triviais, decisões de arquitetura, atualizações amplas de documentação ou qualquer trabalho que precisa de aprovação antes da execução.

## Inputs
- Pedido do usuário
- Docs fonte e specs relevantes
- Arquivos atuais do repositório
- Restrições, riscos e expectativas de validação conhecidos

## Regras
- Inspecionar arquivos relevantes antes de planejar.
- Não inventar comandos, stack, URLs, infraestrutura ou regras de negócio.
- Preferir specs para requisitos duráveis.
- Parar para aprovação antes de mudanças de risco, amplas ou destrutivas.

## Workflow
1. Clarificar objetivo e escopo.
2. Ler docs/specs/arquivos relevantes.
3. Identificar suposições, incógnitas e riscos.
4. Listar arquivos afetados e abordagem de validação.
5. Propor passos incrementais.

## Validação
Plano deve ser baseado em evidência e incluir validação que pode realmente ser executada.

## Stop conditions
Parar se requisitos estiverem pouco claros, validação for impossível ou plano tocar auth, schemas, billing, deploy, APIs públicas ou ações destrutivas sem aprovação.

## Output
Objetivo, escopo, passos, arquivos afetados, validação, riscos, suposições, necessidades de aprovação.
