---
name: implement
description: "Use when implementing a small approved change or user explicitly asks to implement. Keep changes scoped; read files before editing."
---

# implement

Canonical source: `.claude/commands/implement.md` — keep in sync.

## Goal
Implementar mudança aprovada e com escopo sem refatoração não relacionada ou comportamento inventado.

## Quando usar
Quando o usuário pede explicitamente para implementar e o trabalho é pequeno ou já aprovado.

## Regras
- Ler arquivos antes de editar.
- Não implementar features de requisitos ambíguos.
- Não mudar auth, schemas, billing, deploy, APIs públicas ou arquitetura amplamente sem aprovação.
- Não inventar comandos ou dependências.
- Manter mudanças com escopo.

## Workflow
1. Confirmar escopo e arquivos afetados.
2. Inspecionar arquivos relevantes.
3. Fazer mudanças mínimas.
4. Atualizar testes/docs somente onde necessário.
5. Executar validação disponível.
6. Revisar diff para mudanças não relacionadas.

## Output
Resumo, arquivos alterados, validação, riscos, próximo passo.
