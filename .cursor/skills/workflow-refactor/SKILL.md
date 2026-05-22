---
name: workflow-refactor
description: "Use for code organization, duplication reduction, dependency direction, or boundary cleanup — without changing product behavior or public contracts."
---

# workflow-refactor

Canonical source: `.claude/workflows/refactor.md` — keep in sync.

## Goal
Melhorar estrutura interna sem mudar comportamento de produto.

## Quando usar
Para organização de código, redução de duplicação, direção de dependência ou limpeza de boundaries após código de implementação existir.

## Regras
- Não refatorar sem escopo claro.
- Não mudar comportamento, APIs, schemas, auth, billing ou config de deploy a menos que separadamente aprovado.
- Preservar comportamento observável e traceabilidade RF.
- Preferir mudanças pequenas e reversíveis.

## Workflow
1. Definir comportamento atual e contratos protegidos.
2. Inspecionar arquivos e testes relevantes.
3. Identificar mudanças estruturais mínimas.
4. Implementar incrementalmente.
5. Executar testes e revisar diffs.
6. Documentar riscos residuais.

## Output
Escopo do refactor, evidência de comportamento inalterado, arquivos alterados, validação, riscos.
