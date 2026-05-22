# Financial Platform — Agent Guide (Cursor)

## Fontes de verdade

| Conteúdo | Localização |
|----------|-------------|
| Produto, RF01–RF14, MVP | `docs/inicial/01-prd.md`, `docs/inicial/04-requisitos-funcionais.md` |
| Contexto consolidado | `docs/claude/PROJECT_CONTEXT.md` |
| Arquitetura e stack | `docs/claude/ARCHITECTURE.md`, `docs/inicial/06-diagrama-textual.md` |
| ADRs e decisões abertas | `docs/claude/DECISIONS.md`, `docs/claude/PENDING_DECISIONS.md` |
| Roadmap e status de fases | `docs/claude/ROADMAP.md` |
| Specs durable (TD-####) | `docs/claude/specs/` |
| Instruções para Claude Code | `CLAUDE.md` (referência compartilhada) |

## Regras ativas (Cursor)

`.cursor/rules/` — carregadas automaticamente por `alwaysApply` ou `globs`.

## Skills disponíveis (Cursor)

`.cursor/skills/` — use `spec`, `implement-spec`, `validate-spec`, `plan`, `test`, `review`, `commit` para os fluxos do dia a dia.

## Fluxo padrão

1. **Inspecionar** código e docs relevantes antes de sugerir ou editar.
2. **Spec** (skill `spec`) para trabalho não-trivial — aprovação antes de implementar.
3. **Implementar** com `implement-spec` somente com spec aprovada ou autorização explícita.
4. **Validar** com `validate-spec` antes de encerrar.
5. **Reportar:** resumo, arquivos, validação, riscos, próximo passo.

## Paridade Claude Code ↔ Cursor

`.claude/` e `.cursor/skills/` espelham os mesmos comandos e workflows.  
Se editar um, atualize o outro no mesmo PR.  
`docs/claude/` é IDE-agnóstico e não deve ser duplicado.
