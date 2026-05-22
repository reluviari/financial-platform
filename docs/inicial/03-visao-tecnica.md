A visão técnica da plataforma é fundamentada em uma arquitetura de sistemas distribuídos orientada a eventos, projetada para suportar alta escalabilidade, resiliência e desacoplamento entre os diversos atores do ecossistema financeiro
. O sistema não é apenas um portal, mas uma infraestrutura de distribuição financeira capaz de orquestrar integrações complexas de forma assíncrona
.
Abaixo estão os pilares detalhados da estratégia técnica:
1. Arquitetura de Microsserviços e Responsabilidades
A plataforma é composta por 18 microsserviços especializados, o que permite o escalonamento independente de componentes críticos
.
Orquestração de Ofertas: O Offer Orchestrator Service gerencia a complexidade de consultar múltiplas instituições financeiras simultaneamente
.
Adapters Bancários: Para cada instituição, existe um Bank Adapter Service dedicado. Essa decisão isola as particularidades de cada API externa (SLA, payload, autenticação), garantindo que a instabilidade de um banco não afete os demais
.
Isolamento de Dados (Multi-tenancy): A autorização garante que cada banker acesse estritamente os seus próprios dados e os de seus clientes, reforçando a segurança em nível de aplicação
.
2. Estratégia de Comunicação: Kafka vs. RabbitMQ
O sistema utiliza um modelo híbrido de mensageria para otimizar o fluxo de dados:
Kafka (Eventos de Domínio): Utilizado como barramento para fatos que já ocorreram e possuem relevância histórica ou de auditoria, como CreditSimulationCreated ou ContractCreated
. O uso do Outbox Pattern garante a consistência atômica entre a gravação no banco de dados e a publicação no Kafka, evitando perda de eventos
.
RabbitMQ (Comandos Operacionais): Focado em tarefas que exigem execução imediata ou retentativas, como disparar consultas a bancos específicos (RequestBankOffer) ou enviar notificações via SMS
. Possui estratégias robustas de Retry e Dead Letter Queues (DLQ) para lidar com falhas temporárias em serviços externos
.
3. Resiliência e Performance
A plataforma é desenhada para ser tolerante a falhas de terceiros (instituições financeiras, CRMs ou provedores de SMS)
.
Consultas Paralelas com Timeout: Ao simular crédito, o sistema consulta os bancos em paralelo. Se uma instituição demorar mais que o tempo limite definido, a plataforma retorna os resultados das demais, garantindo que o banker não fique travado por um parceiro lento
.
Processamento Assíncrono: Integrações com CRM, BI e sistemas de notificação ocorrem em segundo plano. Assim, a conclusão de um contrato ou proposta nunca falha devido à indisponibilidade de ferramentas acessórias
.
Metas de Latência: APIs internas devem responder em menos de 200ms, e a exibição de ofertas simuladas deve ocorrer em até 2 segundos
.
4. Observabilidade e SRE
Para gerenciar a complexidade dos 18 serviços, a observabilidade é tratada como requisito central:
Correlation ID: Toda requisição recebe um ID único que atravessa todos os microsserviços, filas e logs, permitindo o rastreamento ponta a ponta de qualquer erro ou gargalo de performance
.
Logs Estruturados: Todos os logs são gerados em formato JSON, facilitando o consumo por ferramentas de análise e a criação de dashboards técnicos e operacionais
.
5. Segurança e Open Finance
Proteção de Dados: Uso de OAuth2/OIDC para autenticação de bankers e usuários internos, além de API keys e/ou mTLS para comunicações B2B seguras conforme a integração
. Dados sensíveis como CPF, renda e atributos financeiros são protegidos, e PII não deve aparecer em logs
. Esses controles seguem as diretrizes da LGPD
.
Open Finance: O Open Finance Consent Service é o componente técnico responsável por gerenciar os consentimentos explícitos dos clientes, permitindo que a plataforma consuma dados de instituições externas para enriquecer o perfil de crédito e aumentar as taxas de aprovação
.
Essa visão técnica assegura que a plataforma possa evoluir de um MVP para um ecossistema robusto, capaz de processar volumes crescentes de originação com 99.9% de disponibilidade