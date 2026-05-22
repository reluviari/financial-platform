A arquitetura de referência da plataforma é baseada em sistemas distribuídos e orientada a eventos, projetada para garantir alta escalabilidade, resiliência e desacoplamento
. Ela utiliza uma estrutura de microsserviços (18 serviços propostos) para gerenciar as complexidades do marketplace de originação de crédito
.
Abaixo estão os pilares detalhados dessa arquitetura:
1. Modelo de Comunicação Híbrido
A plataforma separa a comunicação de acordo com a natureza da mensagem
:
Apache Kafka (Eventos de Domínio): Atua como o barramento de eventos para registrar "fatos" que já ocorreram e possuem relevância histórica ou precisam ser consumidos por múltiplos serviços (ex: CreditSimulationCreated, ContractCreated)
.
RabbitMQ (Comandos Operacionais): Utilizado para filas de trabalho e comandos que exigem execução imediata ou retentativas, como disparar consultas a bancos (RequestBankOffer) ou enviar notificações
.
2. Microsserviços e Responsabilidades
A arquitetura é composta por serviços especializados para isolar domínios de negócio
:
Serviços de Core: Identity & Access, Banker Service, Financial Institution Service e Product Catalog.
Orquestração de Crédito: O Offer Orchestrator Service coordena as consultas simultâneas a múltiplos bancos
.
Adapters Bancários: Cada instituição financeira possui um Bank Adapter Service dedicado para isolar as particularidades de suas APIs (payloads, protocolos e SLAs), evitando que falhas em um banco afetem o ecossistema
.
Serviços de Apoio Assíncronos: Integrações com CRM, BI, Comissões e Notificações operam em segundo plano para não travar a jornada principal do usuário
.
3. Padrões de Resiliência e Design
Transactional Outbox Pattern: Utilizado para garantir a consistência atômica, assegurando que um evento seja publicado no Kafka somente se a transação no banco de dados for bem-sucedida, evitando perda de dados críticos
.
Consultas Paralelas com Timeout: Para evitar que uma instituição lenta prejudique a experiência, o sistema consulta os bancos em paralelo e aplica um tempo limite; se um banco não responder, a plataforma exibe as ofertas dos demais
.
Estratégia de Retry e DLQ: Filas no RabbitMQ possuem políticas de retentativa e Dead Letter Queues para tratar falhas temporárias de integração
.
4. Segurança e Isolamento (Multi-tenancy)
Isolamento de Dados: A arquitetura garante que cada banker acesse estritamente seus próprios dados e os de seus clientes por meio de regras de autorização rígidas
.
Autenticação e Proteção: Uso de OAuth2 para usuários e mTLS para comunicações seguras entre serviços B2B, além de proteção de APIs com Rate Limiting e WAF
.
LGPD: Implementação de um serviço de consentimento (Open Finance Consent Service) para gerenciar de forma transparente o acesso a dados sensíveis
.
5. Observabilidade Integrada
Correlation ID: Toda jornada recebe um ID único que atravessa microsserviços, filas e logs, permitindo rastreamento ponta a ponta
.
Logs Estruturados: Todos os serviços geram logs em formato JSON para facilitar a análise automatizada e a criação de dashboards técnicos e de negócio
.
Essa arquitetura de referência permite que a plataforma suporte o crescimento de usuários e volume de propostas, mantendo uma meta de disponibilidade de 99.9%