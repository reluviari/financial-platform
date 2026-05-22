---
name: spec-gap-analysis
description: "Use before approving a spec or before implementation. Finds ambiguity, missing requirements, untestable criteria, and unsupported assumptions."
---

# spec-gap-analysis

Canonical source: `.claude/skills/spec-gap-analysis.md` — keep in sync.

## Goal
Encontrar ambiguidade, requisitos faltando, conflitos, critérios não testáveis e suposições não suportadas em uma spec.

## Quando usar
Antes de aprovar uma spec ou antes de implementação.

## Regras
- Não preencher gaps inventando fatos.
- Distinguir bloqueadores de melhorias não-bloqueantes.
- Verificar não-objetivos e restrições tão cuidadosamente quanto os requisitos.

## Procedure
1. Revisar objetivo, escopo, não-objetivos e requisitos.
2. Verificar ACs para testabilidade.
3. Comparar afirmações contra evidência fonte.
4. Identificar cobertura faltando: segurança, tenancy, conformidade, observabilidade, validação.
5. Listar perguntas necessárias para aprovação.

## Output
Bloqueadores, gaps não-bloqueantes, suposições, perguntas, veredicto de prontidão.
