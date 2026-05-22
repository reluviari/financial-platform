---
name: validate-spec
description: "Use before closing spec-driven work, or when checking if spec is ready for implementation. Validates ACs, traceability, no invented facts."
---

# validate-spec

Canonical source: `.claude/commands/validate-spec.md` — keep in sync.

## Goal
Validar trabalho completo ou proposto contra requisitos, ACs, restrições e plano de validação de uma spec.

## Quando usar
Antes de reportar conclusão de trabalho baseado em spec ou ao revisar se spec está pronta para implementação.

## Inputs
- Caminho da spec
- Arquivos alterados ou design proposto
- Comandos disponíveis
- Evidência de validação

## Regras
- Não inventar comandos de validação.
- Separar critérios: passou / falhou / bloqueado / não aplicável.
- Verificar escopo e não-objetivos, não só testes.
- Sinalizar traceabilidade para RF IDs faltando onde aplicável.

## Workflow
1. Ler a spec.
2. Listar requisitos e ACs.
3. Mapear cada item para evidência.
4. Executar checks disponíveis ou registrar por que não podem rodar.
5. Identificar desvios, gaps e riscos residuais.

## Validação
Cada aprovação deve citar evidência. Cada item bloqueado deve explicar a dependência ou decisão faltando.

## Stop conditions
Parar se spec estiver faltando, inconsistente ou validação exigir acesso externo não seguro.

## Output
Veredicto, matriz de critérios, comandos/checks executados, gaps, riscos, ação recomendada.
