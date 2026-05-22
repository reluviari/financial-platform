---
name: workflow-spec-driven
description: "Use for a large multi-step feature that needs the full spec → approval → implement → validate cycle. Orchestrates spec, implement-spec, validate-spec skills."
---

# workflow-spec-driven

Canonical source: `.claude/workflows/spec-driven-development.md` — keep in sync.

## Goal
Entregar trabalho não-trivial através de spec aprovada que atua como fonte de verdade para planejamento, implementação, validação e revisão.

## Quando usar
Para features, bugfixes, designs técnicos ou mudanças de risco onde requisitos, ACs, restrições e validação precisam persistir.

## Regras
- Especificar antes de implementar quando requisitos são não-triviais.
- Tratar specs como contratos, não scaffolding de aplicação.
- Não inventar comportamento de produto, regras de negócio, comandos, URLs ou infraestrutura.
- Manter traceabilidade de requisitos para implementação e validação.
- Parar antes de mudanças de risco ou destrutivas sem aprovação explícita.

## Workflow
1. Capturar e classificar o pedido.
2. Criar ou atualizar spec (skill `spec`).
3. Gap analysis: ambiguidade, conflitos, critérios faltando, gaps de validação.
4. Resolver perguntas abertas e gates de aprovação.
5. Obter aprovação explícita antes de implementação.
6. Implementar com `implement-spec` em incrementos com escopo.
7. Validar com `validate-spec`.
8. Revisar traceabilidade e riscos residuais.
9. Commitar somente se solicitado.

## Output
Caminho da spec, escopo, arquivos alterados, evidência de validação, traceabilidade RF, riscos, próximo passo.
