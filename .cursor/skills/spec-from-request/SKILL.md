---
name: spec-from-request
description: "Use when converting a user request into a draft spec structure. Extracts objective, scope, actors, RF IDs, constraints, non-goals."
---

# spec-from-request

Canonical source: `.claude/skills/spec-from-request.md` — keep in sync.

## Goal
Converter pedido do usuário em estrutura de spec draft.

## Quando usar
Quando um pedido precisa de requisitos duráveis, escopo, ACs ou planejamento de validação.

## Regras
- Não inventar comportamento, regras de negócio, comandos, URLs ou infraestrutura.
- Marcar suposições e perguntas abertas.
- Preservar traceabilidade para RF IDs onde prático.

## Procedure
1. Classificar como feature, bugfix, design técnico ou misto.
2. Extrair objetivo, atores, escopo e restrições.
3. Mapear para evidência fonte.
4. Rascunhar requisitos e não-objetivos.
5. Identificar decisões faltando.

## Output
Tipo de spec proposto, objetivo, escopo, não-objetivos, requisitos, suposições, perguntas abertas.
