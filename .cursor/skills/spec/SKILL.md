---
name: spec
description: "Use when creating or updating a durable spec under docs/claude/specs/, or when user says spec, /spec, RF, acceptance criteria, TD-####, technical design, requirements. Do NOT implement — spec only."
---

# spec

Canonical source: `.claude/commands/spec.md` — keep in sync.

## Goal
Criar ou refinar uma spec durável que se torna fonte de verdade para trabalho não-trivial de feature, bugfix ou design técnico.

## Quando usar
Quando há requisitos duráveis, ACs, riscos, não-objetivos ou restrições de implementação.

## Inputs
- Pedido do usuário, issue, bug report, ideia de feature ou decisão técnica
- Spec existente, se houver
- Docs fonte relevantes, especialmente RF01-RF14
- Restrições, não-objetivos, riscos e validação conhecidos

## Regras
- **Não implementar durante spec.**
- Não inventar comportamento de produto, regras de negócio, comandos, URLs, infraestrutura ou ACs.
- Salvar specs duráveis em `docs/claude/specs/`.
- Preservar traceabilidade para RF IDs onde prático.
- Marcar suposições e perguntas abertas claramente.

## Workflow
1. Classificar o pedido: feature, bugfix, design técnico ou misto.
2. Ler docs relevantes e specs existentes.
3. Rascunhar ou atualizar o template de spec mais próximo.
4. Definir escopo, não-objetivos, requisitos, ACs, riscos e validação.
5. Executar gap analysis (ambiguidade, critérios não testáveis).
6. **Parar para aprovação antes de implementação.**

## Validação
Confirmar que a spec é baseada em evidência, testável, com escopo definido e sem fatos inventados.

## Stop conditions
Parar se o objetivo não estiver claro, ACs exigirem comportamento inventado ou áreas de alto risco faltarem restrições.

## Output
Tipo de spec, caminho, status, resumo de requisitos, ACs, riscos, plano de validação, suposições, perguntas abertas.
