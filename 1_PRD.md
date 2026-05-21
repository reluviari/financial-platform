PRD: Plataforma Marketplace de Originação de Crédito (B2B2C)
1. Visão Geral e Contexto
A plataforma é um ecossistema B2B2C que atua como uma "esteira única" de distribuição financeira, posicionada como Credit-as-a-Service / Financial Distribution-as-a-Service
. O objetivo é conectar Bankers (canais de distribuição), Instituições Financeiras (provedores de produtos) e Clientes Finais (tomadores)
.
Tese do Produto: Prover autonomia, rastreabilidade e comparação de ofertas para o banker, permitindo que ele monetize através de SaaS e comissões, enquanto as instituições financeiras acessam distribuição qualificada em escala
.
Diferencial: Transformar processos fragmentados em uma jornada digital fluida com arquitetura orientada a eventos para garantir escala e resiliência
.
2. Personas e Atores
Banker/Originador: Usuário principal que busca agilidade na simulação e clareza nas comissões
.
Cliente Final: Busca as melhores taxas e facilidade na contratação
.
Instituição Financeira: Busca distribuição qualificada de seus produtos
.
Equipes Internas (Comercial, Operação, SRE): Focam em performance, auditoria, suporte e crescimento da plataforma
.
3. Objetivos e Métricas (MVP)
Objetivo de Produto: Entregar uma esteira digital conectando as três pontas do marketplace
.
Métricas de Sucesso:
Produto: Conversão de simulação para proposta e contrato, Total Volume of Credit (TVC), active bankers e tempo médio de contratação
.
Operações: Lead time de simulações e tempo de onboarding de bankers
.
Tecnologia: Disponibilidade de 99.9%, tempo de resposta das APIs < 200ms, ofertas exibidas em aproximadamente 2 segundos, taxa de erro das integrações bancárias, latência P95 e cobertura de testes > 80% quando houver código
.
4. Escopo de Produtos Financeiros (MVP)
A plataforma iniciará com cinco verticais principais
:
Financiamento de Veículos: Dados do veículo e CPF/CNPJ; voltado a lojistas, concessionárias e bankers especializados.
Crédito Imobiliário: Foco em PF/PJ com garantias; voltado a corretores e especialistas imobiliários.
Home Equity: Crédito com garantia de imóvel, com potencial de taxas menores e prazos mais longos.
Consórcio: Auto, imóvel e serviços.
Crédito PF/PJ: Capital de giro, empréstimos pessoais e consignado quando aplicável.
Regra de acesso: Nem todos os bankers terão acesso a todos os produtos. A elegibilidade depende de perfil, certificações e acordos comerciais específicos.
5. Requisitos Funcionais Principais
RF01 a RF03: Gestão de bankers, instituições e catálogo de produtos
.
RF05 e RF06: Simulação de crédito e consulta de ofertas em tempo real
.
RF07 e RF08: Ranking de ofertas (por taxa, comissão ou CET) e criação de propostas
.
RF10 e RF11: Motor de comissionamento dinâmico e gestão de assinatura SaaS para o banker
.
RF12 a RF14: Integração com CRM, notificações via SMS e exportação de dados para BI a cada 30 minutos
.
6. Arquitetura Técnica e Observabilidade
A arquitetura é baseada em microsserviços (18 serviços propostos) utilizando padrões de sistemas distribuídos
:
Comunicação:
Kafka: Para eventos de domínio (ex: CreditSimulationCreated, ContractCreated) e trilha histórica
.
RabbitMQ: Para comandos operacionais e integração assíncrona (ex: disparar SMS, sincronizar CRM)
.
Resiliência: Uso de Outbox Pattern para consistência de dados e Dead Letter Queues (DLQ) para tratamento de falhas
.
Observabilidade: Logs estruturados em JSON, Correlation ID cruzando todos os serviços e dashboards técnicos/executivos
.
7. Segurança e Compliance
Proteção de Dados: Conformidade com a LGPD, mascaramento de dados sensíveis e isolamento de dados por banker (Multi-tenant)
.
Open Finance: Integração para enriquecimento de perfil de crédito mediante consentimento explícito do cliente
.
Auditoria: Trilha completa de ações críticas (login, simulação, assinatura de contrato)
.
8. Análise Competitiva (Baseada em Referências)
De acordo com as referências, a Teddy Digital é o principal benchmark, destacando-se pelo ecossistema Teddy 360 e pioneirismo no Open Finance para originação
.
Pontos de Atenção: A plataforma deve focar em reduzir o "atrito" que bankers enfrentam hoje com processos manuais e múltiplos logins em portais de bancos diferentes
.
Nota: Novos competidores identificados na pesquisa web (como Franq ou CrediHome) serão detalhados após a conclusão da busca em andamento.
9. Roadmap de Implementação
O MVP está dividido em seis fases
:
Fundação: Core operacional e identidade.
Ofertas: Simulação e integração com os primeiros bancos.
Proposta: Fluxo de escolha e envio de documentos.
Fechamento: Ciclo de contrato e comissionamento.
Ecossistema: Integração com CRM e BI.
Inteligência: Implementação de Open Finance.

9. Riscos e Mitigação
Instabilidade de Terceiros: Mitigada por consultas paralelas com timeout e processamento assíncrono
.
Inconsistência de Dados: Resolvida pelo uso do Transactional Outbox Pattern entre o banco de dados e o Kafka
.
Privacidade: Proteção rigorosa de dados sensíveis sob as diretrizes da LGPD