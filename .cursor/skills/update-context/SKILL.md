---
name: update-context
description: "Use after adding a real application stack, new service, commands, CI/CD, docs or ADR. Refreshes CLAUDE.md and docs/claude/ to match repository evidence."
---

# update-context

Canonical source: `.claude/commands/update-context.md` — keep in sync.

## Goal
Atualizar contexto do workspace quando fatos do repositório mudarem.

## Quando usar
Após adicionar stack real, comandos, CI/CD, docs, estrutura de serviço ou decisão arquitetural.

## Regras
- Preservar docs de projeto fonte-de-verdade.
- Não inventar comandos, URLs, stack, infraestrutura ou fatos de produto.
- Reconciliar `CLAUDE.md` em vez de substituir cegamente.
- Manter docs gerados do kit em `docs/claude/`.
- **Atualizar também** `.cursor/rules/` afetadas e skills quando `CLAUDE.md` mudar.

## Workflow
1. Inspecionar estrutura do repositório e novas evidências.
2. Detectar stack e comandos dos arquivos.
3. Atualizar `CLAUDE.md` e arquivos `docs/claude/` relevantes.
4. Atualizar guidance de testes/entrega se comandos executáveis agora existem.
5. Sincronizar rules/skills do Cursor afetadas.
6. Validar consistência.

## Output
Arquivos atualizados, evidência usada, suposições, comandos detectados, perguntas abertas.
