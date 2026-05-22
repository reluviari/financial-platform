---
name: commit
description: "Use ONLY when user explicitly requests a git commit. Never commit proactively. Stage only relevant files; never push unless asked."
---

# commit

Canonical source: `.claude/commands/commit.md` — keep in sync.

## Goal
Preparar e criar commit git focado somente quando o usuário pede explicitamente.

## Regras
- **Nunca commitar sem pedido explícito.**
- Inspecionar status e diff primeiro.
- Staged somente arquivos relevantes por caminho.
- Não incluir secrets, credenciais, config local, artefatos não relacionados ou arquivos temporários.
- Não fazer push a menos que explicitamente solicitado.

## Workflow
1. Verificar git status.
2. Revisar diffs staged e unstaged.
3. Identificar arquivos relevantes.
4. Rascunhar mensagem de commit concisa seguindo estilo do repositório.
5. Staged arquivos específicos.
6. Commitar.
7. Confirmar status final.

## Output
Hash do commit, mensagem, arquivos commitados, status restante da working tree.
