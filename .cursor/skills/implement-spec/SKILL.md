---
name: implement-spec
description: "Use when implementing an approved spec (status: approved) or user explicitly authorizes implementation. Do NOT use for draft specs without authorization."
---

# implement-spec

Canonical source: `.claude/commands/implement-spec.md` — keep in sync.

## Goal
Implementar trabalho de spec aprovada preservando traceabilidade de requisitos → arquivos alterados → validação.

## Quando usar
Após spec em `docs/claude/specs/` aprovada ou usuário autoriza explicitamente implementação.

## Inputs
- Caminho da spec aprovada
- Arquivos fonte relevantes
- ACs e plano de validação
- Notas de aprovação ou restrições

## Regras
- Não implementar de spec draft, ambígua ou conflitante sem autorização explícita.
- Não exceder escopo ou não-objetivos da spec.
- Preservar traceabilidade para RF IDs onde prático.
- Não inventar comandos, stack, infraestrutura, URLs ou comportamento de produto.

## Workflow
1. Ler a spec aprovada.
2. Mapear requisitos para arquivos afetados.
3. Planejar passos de implementação com escopo.
4. Implementar incrementalmente.
5. Atualizar testes/docs onde exigido pela spec.
6. Validar contra cada AC.
7. Registrar desvios ou gaps não resolvidos.

## Validação
Executar plano de validação da spec com comandos reais se disponíveis.

## Stop conditions
Parar se status da spec não for approved, ACs não forem testáveis ou implementação tocaria áreas de risco sem aprovação.

## Output
Caminho/status da spec, requisitos implementados, arquivos alterados, evidência de validação, desvios, riscos, próximo passo.
