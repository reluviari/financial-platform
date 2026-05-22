# .cursor — Regras e Skills do Cursor IDE

Esta pasta complementa `CLAUDE.md` e `.claude/` para uso no **Cursor IDE**.

## Estrutura

```
.cursor/
├── rules/          ← .mdc carregados automaticamente (alwaysApply + globs)
└── skills/         ← Workflows acionáveis pelo agente
```

## Princípios

1. **Fonte de verdade é `docs/claude/`** — specs, ADRs, roadmap, arquitetura.
2. **Rules são resumos curtos** de `CLAUDE.md`; não duplicam tudo.
3. **Skills espelham `.claude/commands`, `.claude/workflows`, `.claude/agents`** — mantenha em sync no mesmo PR.
4. **`docs/claude/` não vai para `.cursor/`** — é documentação IDE-agnóstica.

## Política de sync

| Editou | Atualize também |
|--------|-----------------|
| `.claude/commands/*.md` | `.cursor/skills/<mesmo-nome>/SKILL.md` |
| `.claude/workflows/*.md` | `.cursor/skills/workflow-*/SKILL.md` |
| `.claude/agents/*.md` | `.cursor/skills/agent-*/SKILL.md` |
| `CLAUDE.md` (seção arch/stack) | Rules `10`, `11`, `12`, `20`, `03` |
