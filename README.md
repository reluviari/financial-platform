# Marketplace de Originação de Crédito B2B2C

Este repositório documenta uma plataforma B2B2C de originação de crédito, posicionada como Credit-as-a-Service / Financial Distribution-as-a-Service.

A plataforma conecta três pilares principais:

| Pilar | Papel |
| --- | --- |
| Banker / originador | Canal de distribuição que simula, compara, propõe, contrata e acompanha produtos financeiros para sua carteira de clientes. |
| Instituição financeira | Provedor de produtos, como bancos, fintechs e seguradoras, integrado por APIs e adapters dedicados. |
| Cliente final | Tomador PF/PJ que contrata crédito ou produtos financeiros através da jornada do banker. |

## Proposta de valor

A tese central é transformar um mercado de crédito fragmentado e operacional em uma esteira única digital. O banker ganha autonomia, rastreabilidade, comparação de ofertas e clareza de comissões. As instituições financeiras ganham distribuição qualificada em escala.

## Modelo de negócio

| Receita | Descrição |
| --- | --- |
| SaaS | Mensalidade paga pelo banker para acesso à plataforma. |
| Comissão | Receita variável por contrato fechado, conforme produto, instituição e valor contratado. |

## Escopo MVP

O MVP cobre cinco verticais:

1. Financiamento de veículos.
2. Crédito imobiliário.
3. Home equity.
4. Consórcio.
5. Crédito PF/PJ, incluindo capital de giro, empréstimos pessoais e consignado quando aplicável.

O acesso a produtos não é universal. A elegibilidade depende do perfil do banker, certificações e acordos comerciais específicos.

## Arquitetura planejada

A arquitetura alvo é baseada em microsserviços orientados a eventos, com separação clara entre eventos de domínio e comandos operacionais:

| Componente | Uso planejado |
| --- | --- |
| Kafka | Barramento de eventos de domínio, como `CreditSimulationCreated`, `OfferReceived`, `ProposalCreated` e `ContractCreated`. |
| RabbitMQ | Comandos operacionais e filas de trabalho com retry e DLQ, como `RequestBankOffer`, CRM sync e SMS. |
| Transactional Outbox | Consistência entre gravações críticas e publicação de eventos. |
| Bank Adapters | Um adapter por instituição para isolar payloads, protocolos, autenticação, SLAs e falhas. |
| Database-per-service | Cada serviço é dono dos seus dados, sem compartilhamento direto de tabelas. |

## Persistência planejada

| Tipo | Uso planejado |
| --- | --- |
| SQL/PostgreSQL | Dados financeiros consistentes: contratos, propostas, comissões, billing, permissões e trilhas de acesso. |
| Redis | Estado temporário de orquestração, correlação, timeouts e agregação parcial de ofertas. |
| NoSQL/MongoDB | Dados flexíveis ou semiestruturados, como perfis enriquecidos ou respostas brutas de adapters, se confirmado em implementação futura. |
| S3/object storage | Documentos, artefatos de auditoria, arquivos de payload bruto ou logs, se confirmado em implementação futura. |

## Segurança e compliance

- OAuth2/OIDC para bankers e usuários internos.
- API keys e/ou mTLS para integrações B2B quando aplicável.
- LGPD, consentimento explícito para Open Finance, auditabilidade e mascaramento de PII são requisitos.
- Dados sensíveis como CPF e renda devem ser protegidos e não devem aparecer em logs.
- Todas as jornadas devem carregar Correlation ID e logs estruturados em JSON.

## Métricas de sucesso

| Categoria | Métricas |
| --- | --- |
| Produto | Total Volume of Credit (TVC), conversão de simulação para proposta, active bankers. |
| Operações | Lead time de simulações e tempo de onboarding de bankers. |
| Tecnologia | API uptime, erro em integrações bancárias, P95 latency, APIs abaixo de 200ms quando aplicável e ofertas em aproximadamente 2 segundos. |

## Estado atual do repositório

Este repositório ainda é documental. Não há código de aplicação, stack runtime, comandos de build/test/lint, CI/CD, Docker ou configuração de deploy.

Documentos principais:

- `1_PRD.md`
- `2_VISAO_EXECUTIVA.md`
- `3_VISAO_TECNICA.md`
- `4_REQUISITOS_FUNCIONAIS.md`
- `5_ARQUITEURA_REFERENCIA.md`
- `6_DIAGRAMA_TEXTUAL.md`
- `7_ADICIONAL.md`
- `docs/claude/`

## Como validar hoje

Como não há aplicação, a validação atual é documental: revisar consistência entre briefing, PRD, requisitos funcionais, visão técnica, arquitetura de referência e specs em `docs/claude/specs/`.
