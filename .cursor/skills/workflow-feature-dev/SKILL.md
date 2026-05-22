---
name: workflow-feature-dev
description: "Use for new user-facing or system capabilities in the credit origination marketplace. End-to-end: classify → spec → plan → implement → validate → review."
---

# workflow-feature-dev

Canonical source: `.claude/workflows/feature-development.md` — keep in sync.

## Goal
Entregar feature com escopo através de requisitos, design, implementação, validação e revisão.

## Contexto necessário
- Pedido do usuário ou spec aprovada
- RF IDs relevantes de `docs/inicial/04-requisitos-funcionais.md`
- Docs de produto e arquitetura
- Comandos de validação disponíveis

## Regras
- Criar ou atualizar spec para features não-triviais.
- Não inventar comportamento de produto, stack, comandos, URLs ou infraestrutura.
- Preservar traceabilidade RF onde prático.
- Parar antes de mudanças em auth, billing, schema, API pública, deploy ou arquitetura ampla sem aprovação.

## Workflow
1. Classificar feature e mapear para RF IDs.
2. Rascunhar/aprovar spec.
3. Planejar serviços, dados, eventos, comandos e validação afetados.
4. Implementar somente escopo aprovado.
5. Validar ACs.
6. Revisar segurança, tenancy, conformidade, observabilidade e documentação.

## Output
Caminho da spec, escopo, arquivos alterados, evidência de validação, traceabilidade RF, riscos, próximo passo.
