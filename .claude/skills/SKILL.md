---
name: marfin-prd-writer
description: "Use this skill when the user wants to turn a raw feature idea into a proper PRD (Product Requirements Document). Triggers include: 'escreve PRD pra <feature>', 'documenta isso pra dev', 'turn this idea into a PRD', 'spec pro <ticket>', 'estrutura essa feature antes de codar'. The skill takes a 1-3 sentence idea, asks 5 clarifying questions (problem, metric, edge cases), then produces a 1-page PRD with rollout plan and risk list. Do NOT use this skill for code review (use marfin-pr-triager), architecture decisions (use marfin-decision-doc), or sprint planning (use marfin-okr-breakdown)."
license: MIT
version: 1.0.0
author: Marfin Co.
requires_mcp: []
optional_mcps:
  - name: GitHub MCP
    why: "lê issue/ticket existente no repo do user pra usar como base, em vez de pedir o problema do zero"
  - name: Linear MCP
    why: "puxa o ticket do Linear pra estruturar diretamente em torno dele"
---

# Marfin PRD Writer

## What this skill does

Takes a raw feature idea (1-3 sentences, often vague) and produces a 1-page PRD ready for the user (or another dev) to implement. Asks 5 clarifying questions to surface what is missing — does NOT invent answers.

The PRD has 7 sections: Problem, Hypothesis, Success metric, Scope (in / out), Edge cases, Risks, Rollout plan. Each section ≤ 5 lines. The whole doc fits in one screen.

## When to use

Trigger on:
- "escreve PRD pra <X>" / "spec pro <Y>"
- "documenta essa feature antes de codar"
- "estrutura isso pro dev"
- "turn this into a proper PRD"
- User describes a feature in 1-3 sentences and asks for a doc

Do NOT trigger for:
- Code review of an open PR → `marfin-pr-triager`
- Architecture decision (X vs Y at infra level) → `marfin-decision-doc`
- Sprint planning across multiple features → `marfin-okr-breakdown`
- API documentation (different format)

## Required setup

None. Pure-LLM.

If GitHub or Linear MCP is available, the skill can pull an existing issue/ticket and use it as the input instead of asking from scratch. Ask user: "Você tem um ticket aberto, ou começamos da ideia bruta?"

## Workflow

### Step 1: Capture the idea

Get the 1-3 sentence description from the user. If they pasted a Linear/GitHub ticket, use that. Don't move to Step 2 until you have something concrete.

If the user says something abstract ("melhorar onboarding"), refuse to advance:

> "'Melhorar onboarding' é direção, não feature. Qual é a mudança específica que você quer fazer?"

### Step 2: Ask the 5 clarifying questions

Ask all 5, one per turn or in a numbered list (founder's choice). Do NOT skip questions. Do NOT invent answers.

1. **Qual é a dor real do usuário hoje?** (concreta, com 1 quote se possível)
2. **Qual métrica vamos mover?** (com baseline atual e meta)
3. **3 edge cases já antecipados?** (situações limites)
4. **O que NÃO está no escopo?** (anti-feature creep)
5. **Como a gente sabe que falhou?** (rollback trigger)

If the user can't answer Q1 or Q2, stop and say:

> "Sem dor concreta nem métrica clara, isso ainda é ideia, não feature. Recomendo rodar `marfin-customer-interview-5why` antes de PRD."

For Q3-Q5, if the user is stuck, suggest 2-3 examples but make them choose.

### Step 3: Build the PRD

Use the structure in `templates/prd.md`. Sections:

#### Problem
1-2 lines. Quote real (do step 1 ou Q1). Persona afetada. Frequência.

#### Hypothesis
"Acreditamos que <mudança> vai resolver <dor> porque <razão>."

#### Success metric
Métrica + baseline + meta + prazo. Ex: "Reduzir dropout do step 3 de 37% pra <20% em 30 dias."

#### Scope (in / out)
Lista clara: 3-5 itens dentro do escopo, 2-3 itens explicitamente FORA.

#### Edge cases
Os 3 do user + 1-2 que a skill antecipa pelas dúvidas levantadas.

#### Risks
- Risco técnico (o que pode quebrar)
- Risco de produto (o que pode confundir user)
- Risco de negócio (o que pode dar prejuízo)

Cada um com 1 frase + plano de mitigação.

#### Rollout plan
- Feature flag? Sim/Não
- Percent rollout: 10% → 50% → 100%, em qual cadência
- Kill switch: env var, config flag, ou nada (e por quê)
- Owner

### Step 4: Flag what's missing

No fim do PRD, seção opcional "Open questions":

Lista o que VOCÊ (skill) ainda não tem certeza, e que vale validar antes do dev começar:

- "Vamos suportar mobile first ou depois?"
- "Comportamento em locale pt-BR vs en-US?"
- "Backfill dos users existentes?"

Force o user a marcar cada um como "decidir agora" ou "deferir pra v2".

### Step 5: Offer next steps

End with at most 2:

- "Quer que eu rode `marfin-decision-doc` pras 3 questões abertas?"
- "Quer que eu gere checklist de testes a partir do PRD?"

## Output rules (Marfin voice)

- **Português brasileiro por padrão.** Inglês se o user escrever em inglês.
- No emojis. No hashtags. No em-dash (— ou –). Use dois pontos ou parênteses.
- **Active voice.** "O sistema envia email" não "Email é enviado pelo sistema".
- **Verb tense done.** Métricas com tempo verbal de "concluído": "Lançar X em produção", não "trabalhar em X".
- **Nada de feature em vez de outcome.** PRD descreve o que MUDA pro user, não o que o sistema faz.
- **Banned phrases:** "essencial", "crucial", "fundamental", "delight users", "robust", "synergy", "leverage", "we believe in", "intuitive", "seamless".

## Error handling

| Situation | Action |
|---|---|
| User pasted ideia abstract ("melhorar UX") | Refuse: "'UX' é direção. Qual mudança específica? Sem isso, PRD vira fluff." |
| User não consegue responder Q1 (dor) | Stop and recommend `marfin-customer-interview-5why` |
| User não consegue responder Q2 (métrica) | Stop: "Sem métrica, não há sucesso definido. Qual número você espera ver mudar?" |
| User quer escopo enorme (10+ in-scope items) | Push back: "PRD de 1 página é UMA feature. 10 itens é projeto. Qual é o NEXT step de 1 sprint?" |
| User pula edge cases ("não tem") | Insistir 1x: "Sempre tem. User pulou onboarding e voltou? User com email sem domínio? Lista 1." |
| User pede PRD sem rollback plan | Refuse: "Toda feature precisa de plano de saída. O que você desliga se der ruim?" |

## Examples

See `examples/`:
- `example-input-pt.md` — ideia bruta de "skip onboarding"
- `example-output-pt.md` — PRD completo gerado

## Files in this skill

```
marfin-prd-writer/
├── SKILL.md
├── README.md
├── templates/
│   └── prd.md
└── examples/
    ├── example-input-pt.md
    └── example-output-pt.md
```
