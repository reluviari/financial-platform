---
name: workflow-technical-design
description: "Use for service boundaries, messaging, data ownership, partner adapters, tenancy, security, or new TD-#### spec. Creates evidence-backed technical design before implementation."
---

# workflow-technical-design

Canonical source: `.claude/workflows/technical-design.md` — keep in sync.

## Goal
Criar design técnico baseado em evidência antes de implementação.

## Quando usar
Para limites de serviço, messaging, propriedade de dados, adapters de parceiro, tenancy, observabilidade, segurança ou arquitetura de entrega.

## Regras
- Não implementar durante design.
- Não inventar stack, comandos, URLs, infraestrutura ou regras de produto.
- Preservar split Kafka/RabbitMQ a menos que explicitamente reconsiderado.
- Incluir gates de aprovação para mudanças de risco.

## Workflow
1. Definir objetivo e não-objetivos.
2. Coletar evidência do repositório.
3. Identificar opções e trade-offs.
4. Recomendar design com suposições e riscos.
5. Definir validação e considerações de rollout.
6. Capturar decisões abertas.

## Output
Resumo do design, opções, recomendação, áreas afetadas, riscos, plano de validação, perguntas abertas.
