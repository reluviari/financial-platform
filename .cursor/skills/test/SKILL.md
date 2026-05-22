---
name: test
description: "Use after implementation, before review/commit, or when checking spec acceptance criteria. Detects and runs Nx/Jest/Playwright commands from repository evidence."
---

# test

Canonical source: `.claude/commands/test.md` — keep in sync.

## Goal
Executar ou planejar validação usando comandos evidenciados pelo repositório.

## Regras
- Não inventar comandos.
- Detectar comandos de evidência do repositório antes de executar.
- Não executar comandos destrutivos, de produção, migração ou serviços externos sem aprovação.
- Para mudanças só de documentação, usar inspeção quando checks executáveis são desnecessários.

## Workflow
1. Detectar comandos disponíveis em `package.json`, `nx.json`, configs de projeto e CI.
2. Preferir checks Nx afetados ou por projeto quando suficientes.
3. Para validação ampla: `npm run format:check`, `npm run lint`, `npm run test`, `npm run build`.
4. Executar checks se disponíveis e seguros para o escopo solicitado.
5. Registrar output e falhas.
6. Se nenhum comando relevante aplicar, documentar validação manual.

## Output
Comandos detectados, comandos executados, resultados, falhas, gaps de validação restantes.
