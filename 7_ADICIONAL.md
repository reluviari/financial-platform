O enquadramento da plataforma como um Marketplace B2B2C de Originação de Crédito significa que ela não é apenas um site de vendas, mas um ecossistema complexo que conecta três pontas distintas em uma jornada digital unificada
.
Abaixo, detalho os componentes desse conceito com base nos documentos:
1. O que significa B2B2C neste contexto?
Diferente de um modelo B2C (empresa para consumidor) ou B2B (empresa para empresa), este modelo envolve três atores principais
:
O primeiro "B" (Business): Refere-se às Instituições Financeiras (bancos, fintechs e seguradoras) que fornecem os produtos
.
O segundo "B" (Business): É o Banker ou Originador, o usuário principal da plataforma. Ele é um profissional ou empresa que possui o relacionamento direto com o cliente e usa a ferramenta para operacionalizar a venda
.
O "C" (Consumer): É o Cliente Final, a pessoa física ou jurídica que efetivamente contrata o crédito ou produto financeiro
.
2. Marketplace de Originação
O termo "marketplace" indica que a plataforma oferece um catálogo multi-institucional
. Em vez de o banker estar limitado aos produtos de um único banco, ele pode consultar, comparar e ofertar opções de diversos parceiros em um só lugar
. A originação refere-se ao processo completo de "nascer" um crédito: desde a simulação inicial, passando pela coleta de documentos e análise, até a assinatura do contrato final
.
3. Pilares do Modelo de Negócio
Para sustentar esse enquadramento, a plataforma opera sob duas lógicas de receita
:
SaaS (Software as a Service): O banker paga uma mensalidade para ter acesso à tecnologia e à infraestrutura de vendas
.
Sucesso/Comissão: A plataforma e o banker ganham uma porcentagem sobre os contratos efetivamente fechados, garantindo o alinhamento de interesses entre as partes
.
4. Diferencial da "Esteira Única"
O objetivo central desse enquadramento é resolver o problema da fragmentação
. Antes, o banker precisava acessar vários portais de bancos diferentes e lidar com processos manuais. Como um Marketplace B2B2C, a plataforma transforma isso em uma esteira digital única, onde a autonomia do banker e a rastreabilidade das propostas são as prioridades
.
Em resumo, o produto é uma infraestrutura de distribuição financeira que permite que profissionais independentes atuem como "mini-bancos", oferecendo uma vasta gama de produtos (veículos, imóveis, consórcios, crédito PJ) com suporte tecnológico de ponta
.


O conceito e a visão de um Marketplace de Originação de Crédito, conforme explorado nas fontes, transcendem a ideia de um simples portal de vendas para se consolidar como um ecossistema B2B2C de distribuição financeira
. Essa estrutura visa conectar de forma fluida três pontas: as Instituições Financeiras (provedoras de produtos), os Bankers (canais de distribuição e relacionamento) e os Clientes Finais (tomadores do crédito)
.
Abaixo, detalho os pilares desse conceito e a visão estratégica que as fontes apresentam para esse mercado:
1. O Conceito de "Esteira Única"
O valor central deste modelo de negócio reside em transformar uma operação historicamente fragmentada e manual em uma esteira digital única
.
Problema a resolver: Atualmente, os bankers enfrentam múltiplos processos manuais, falta de padronização e necessidade de acessar diversos portais bancários para simular uma única operação
.
A solução: Uma infraestrutura que centraliza a consulta, comparação e contratação, reduzindo drasticamente o tempo entre a simulação e a proposta formal
. Benchmarks como a Teddy Open Finance e a Franq reforçam essa visão ao se posicionarem como a "ponte" que rompe as barreiras dos sistemas legados das instituições tradicionais
.
2. A Tese do Produto: Autonomia e Monetização
A visão estratégica foca em dar protagonismo ao banker (ou "Personal Banker"), permitindo que ele atue com independência em relação aos grandes bancos
.
Autonomia: O banker é o dono da sua carteira de clientes e tem liberdade para recomendar o produto mais adequado, sem conflitos de interesse, comparando ofertas de diversas instituições em tempo real
.
Modelo de Negócio Híbrido: A sustentabilidade financeira vem da combinação de SaaS (mensalidade paga pelo banker pelo uso da tecnologia) e comissão por performance (ganho sobre cada contrato fechado)
.
3. Visão Ampla: O Ecossistema de Originação no Mercado
As fontes externas (como Creditas, Franq e Teddy) mostram que esse mercado está em expansão acelerada, impulsionado pela digitalização e pelo Open Finance
.
Impacto do Open Finance: Ele é visto como o "futuro da originação", permitindo o compartilhamento seguro de dados para que os bancos ofereçam taxas mais personalizadas e os bankers tenham uma análise de crédito muito mais precisa do cliente
.
Escalabilidade Tecnológica: A visão técnica exige uma arquitetura orientada a eventos (utilizando Kafka e RabbitMQ) para garantir que o sistema suporte grandes volumes de transações e se recupere rapidamente de falhas em integrações externas
.
Distribuição Qualificada: Para os bancos, o marketplace não é apenas um site, mas um canal de originação qualificada, onde os produtos chegam aos clientes através de especialistas que já fizeram a curadoria inicial
.
4. Diferenciação e Princípios
Para que essa visão de marketplace tenha sucesso, as fontes estabelecem princípios rígidos:
Rastreabilidade Total: O banker deve ter visibilidade clara de cada etapa da proposta e das comissões a receber
.
Foco na Experiência (Customer Centric): A jornada de contratação deve ser 100% digital, eliminando burocracias e papelada, como exemplificado pela Pontte e BX Blue
.
Segurança e Compliance: Dado que o sistema lida com PII (dados pessoalmente identificáveis) e dados financeiros, a conformidade com a LGPD e o uso de protocolos de segurança robustos (OAuth2, mTLS) são pilares inegociáveis
.
Em resumo, o Marketplace de Originação de Crédito é definido como uma infraestrutura de "Banking as a Service" ou "Finanças Embarcadas" (Embedded Finance) que permite a qualquer originador qualificado operar como uma plataforma financeira completa sob sua própria marca ou gestão


A arquitetura técnica de um Marketplace de Originação de Crédito, conforme descrita nas fontes, é fundamentada em um modelo de sistemas distribuídos orientado a eventos, projetado para resolver a complexidade de conectar múltiplos bancos a uma vasta rede de distribuidores (bankers) com alta performance e resiliência
.
Abaixo, detalho os componentes centrais dessa arquitetura:
1. Desacoplamento via Microsserviços
A plataforma é estruturada em 18 microsserviços especializados, seguindo o princípio de responsabilidade única
. Essa modularidade permite que partes específicas do sistema, como o motor de simulação ou o ranking de ofertas, escalem independentemente conforme a demanda
.
Database per Service: Cada serviço é dono de sua própria persistência, evitando acoplamento pelo banco de dados
.
Persistência Poliglota: O sistema utiliza SQL (PostgreSQL) para o "core" financeiro que exige consistência forte (contratos, comissões) e NoSQL (Redis, MongoDB, S3) para dados flexíveis ou de alta velocidade, como perfis enriquecidos de clientes e logs de auditoria
.
2. Mensageria Híbrida: Kafka e RabbitMQ
Uma decisão arquitetural crítica é o uso de duas tecnologias de mensageria para propósitos distintos
:
Apache Kafka: Atua como o barramento de eventos de domínio. Ele registra "fatos" imutáveis que já ocorreram (ex: ContractCreated), servindo como uma trilha histórica para auditoria e alimentação assíncrona de BI e CRM
.
RabbitMQ: É utilizado para comandos operacionais e filas de trabalho que exigem retentativas (retries) e tratamento de falhas (DLQ), como o disparo de solicitações para os bancos e envio de SMS
.
3. Integração e Resiliência (Bank Adapters)
Para lidar com a instabilidade e as diferenças técnicas entre as instituições financeiras, a arquitetura utiliza o padrão Bank Adapters
.
Isolamento de Falhas: Cada banco possui um serviço de adaptador dedicado. Se o sistema de um banco parceiro ficar lento ou cair, o impacto é isolado, não afetando os outros produtos da plataforma
.
Consultas Paralelas com Timeout: Durante uma simulação, a plataforma consulta múltiplos bancos simultaneamente. Se uma instituição não responder dentro de um tempo limite, o sistema ignora essa resposta lenta e apresenta as ofertas das demais, garantindo que o banker não fique travado
.
4. Consistência e Padronização
Transactional Outbox Pattern: Para evitar inconsistências onde um dado é salvo no banco mas a mensagem falha ao ser enviada para o Kafka, a arquitetura implementa este padrão, garantindo que o evento só seja publicado se a transação no banco for bem-sucedida
.
Observabilidade com Correlation ID: Toda jornada recebe um identificador único que atravessa microsserviços, filas e logs em formato JSON, permitindo que o time de SRE rastreie uma falha ponta a ponta em tempo real
.
5. Segurança e "Full Banking"
A arquitetura reflete o que benchmarks de mercado como a Topaz chamam de plataforma Full Banking, cobrindo desde o onboarding até o regulatório
.
Segurança B2B: Além do OAuth2/OIDC para usuários, utiliza-se mTLS para comunicações seguras entre a plataforma e os bancos parceiros
.
Isolamento Multi-tenant: A camada de autorização garante que um banker nunca acesse os dados ou propostas de outro, mantendo o isolamento lógico mesmo em infraestruturas compartilhadas
.
Essa abordagem técnica permite que a plataforma suporte o crescimento de usuários e volume de dados sem comprometer as metas de performance, como o tempo de resposta de APIs inferior a 200ms

o contexto de uma arquitetura de microsserviços para um marketplace de originação de crédito, as fontes descrevem o Identity & Access Service como o componente fundamental e o primeiro serviço da estrutura, atuando como o guardião da autenticação e autorização de todo o ecossistema
.
Abaixo, detalho como esse tema é abordado sob as perspectivas de segurança, arquitetura e persistência de dados:
1. Responsabilidades e Métodos de Autenticação
O serviço de identidade é responsável por garantir que apenas usuários e sistemas legítimos acessem a plataforma. As fontes preconizam estratégias distintas dependendo do ator
:
Para Usuários Humanos (Bankers e Equipes Internas): Exige-se o uso de Autenticação de Múltiplos Fatores (MFA) para garantir uma camada extra de proteção sobre as credenciais
.
Para Integrações B2B (Bancos e Fintechs): A arquitetura utiliza padrões modernos como OAuth2 e OpenID Connect (OIDC), garantindo que as trocas de informações entre sistemas ocorram de forma segura e padronizada
.
2. Autorização Granular e Isolamento de Dados
Diferente da autenticação (quem é você), a autorização define o que você pode fazer. As fontes estabelecem princípios rígidos para microsserviços:
Uso de Escopos: As permissões são gerenciadas através de escopos específicos, como banker:read, simulation:write, proposal:create e contract:sign
. Isso garante o princípio do privilégio mínimo.
Regra Central de Isolamento (Multi-tenancy): Em um marketplace, é vital que cada banker acesse estritamente os seus próprios dados e os de seus respectivos clientes finais
. O serviço de identidade deve garantir esse isolamento lógico para evitar o vazamento de informações entre concorrentes.
3. Persistência de Dados e Consistência
Diferente de outros microsserviços que podem usar bancos NoSQL para maior flexibilidade, o Identity & Access Service deve utilizar obrigatoriamente um banco de dados SQL (como PostgreSQL)
.
Justificativa: Dados de usuários, permissões, vínculos e trilhas de acesso exigem consistência forte e propriedades ACID
. Uma falha na consistência aqui poderia permitir que um usuário desativado ainda tivesse acesso ou que permissões fossem aplicadas incorretamente.
4. Auditabilidade e Conformidade (LGPD)
O gerenciamento de identidade está diretamente ligado à conformidade com a LGPD e à segurança operacional:
Eventos Auditáveis: Ações críticas como logins, logouts, falhas de autenticação, alteração de senhas e mudanças de permissão devem ser registradas como eventos auditáveis
.
Logs de Acesso: Todos os serviços devem gerar logs estruturados em JSON que incluam o contexto do usuário (respeitando o mascaramento de dados sensíveis), permitindo que o time de SRE rastreie quem acessou o quê e quando
.
5. Integração com o Ecossistema
O serviço de identidade não atua isoladamente. Ele interage com o API Gateway, que funciona como a porta de entrada e valida os tokens gerados pelo Identity Service antes de encaminhar as requisições para os microsserviços de negócio (como o Banker Service ou o Contract Service)
. Essa separação garante que a lógica de negócio de crédito não seja "poluída" com lógica de segurança complexa.

Na arquitetura de microsserviços detalhada nas fontes, o Identity & Access Service é posicionado como o componente fundamental e o primeiro serviço da estrutura, atuando como o guardião da segurança para todo o ecossistema
. Em um contexto de marketplace de originação de crédito, esse serviço resolve a complexidade de gerenciar múltiplos perfis (bankers, parceiros e equipes internas) de forma centralizada e segura
.
Abaixo, detalho os pilares desse serviço conforme os documentos:
1. Responsabilidade e Centralização
O serviço é o único responsável por autenticação (confirmar quem é o usuário) e autorização (definir o que ele pode fazer)
. Ao centralizar essas funções, evita-se que a lógica de segurança seja replicada em cada um dos outros 17 microsserviços, permitindo que serviços como o de Simulação ou Contratos foquem estritamente em suas regras de negócio
.
2. Padrões de Autenticação Diferenciados
As fontes estabelecem estratégias distintas baseadas no tipo de ator que acessa a plataforma:
Usuários Humanos (Bankers e Internos): É exigido o uso de Autenticação de Múltiplos Fatores (MFA) para mitigar riscos de acesso indevido
.
Integrações B2B (Bancos e Fintechs): A comunicação entre sistemas deve utilizar padrões modernos de mercado como OAuth2 e OpenID Connect (OIDC)
.
3. Autorização Granular e Multi-tenancy
A autorização é tratada através de escopos específicos, garantindo o princípio do privilégio mínimo
. Exemplos de escopos citados incluem banker:read, simulation:write e contract:sign
.
Isolamento de Dados: Uma regra central de segurança é que cada banker deve acessar estritamente apenas seus próprios dados e os de seus clientes
. O Identity Service é o responsável por garantir esse isolamento (multi-tenancy), impedindo o vazamento de informações sensíveis entre diferentes originadores
.
4. Estratégia de Persistência SQL
Diferente de serviços auxiliares que podem usar bancos NoSQL para escala, o Identity & Access Service deve obrigatoriamente utilizar SQL (PostgreSQL)
.
Justificativa: Dados de usuários, permissões, vínculos e trilhas de acesso exigem consistência forte e transacional (ACID)
. Qualquer inconsistência na base de identidades poderia comprometer a integridade de todo o sistema financeiro
.
5. Auditabilidade e Compliance
O serviço desempenha um papel crítico no cumprimento da LGPD e em normas de auditoria
. Ele deve registrar como eventos auditáveis ações como:
Logins e logouts
.
Falhas de autenticação
.
Trocas de senha e alterações de permissões de acesso
.
Além disso, o serviço interage diretamente com o API Gateway, que funciona como um "escudo" para as APIs da plataforma, validando os tokens emitidos pelo serviço de identidade antes de permitir que qualquer requisição chegue aos microsserviços de negócio

Na arquitetura de microsserviços da plataforma, o Offer Orchestrator Service (Serviço Orquestrador de Ofertas) desempenha o papel de "cérebro" operacional durante a jornada de simulação de crédito
. Sua função principal é coordenar consultas simultâneas a múltiplas instituições financeiras, garantindo que o banker receba as melhores opções de forma rápida e organizada
.
Abaixo, detalho como esse componente funciona e se integra ao ecossistema de microsserviços:
1. Responsabilidade e Fluxo de Trabalho
O Orquestrador não realiza a integração direta com os bancos; em vez disso, ele gerencia o fluxo de solicitações e respostas
.
Gatilho: O fluxo começa quando o serviço de simulação publica o evento CreditSimulationCreated no Kafka
.
Ação: O Orquestrador consome esse evento e dispara comandos RequestBankOffer através do RabbitMQ para os diversos Bank Adapters (um para cada instituição parceira)
.
Consolidação: Ele aguarda o retorno das ofertas (evento OfferReceived) para consolidar os resultados e enviá-los para o serviço de ranking
.
2. Padrão de Resiliência: Consulta Paralela com Timeout
Uma das decisões arquiteturais mais críticas que envolvem o Orquestrador é a consulta paralela com timeout
.
O Problema: Em um marketplace, as APIs de diferentes bancos possuem SLAs (níveis de serviço) e tempos de resposta variados. Uma instituição lenta poderia travar toda a experiência do banker
.
A Solução: O Orquestrador dispara as consultas simultaneamente. Se uma instituição financeira demorar mais do que o tempo limite definido, o Orquestrador segue o processo com as ofertas que já foram recebidas, garantindo que a jornada do usuário não seja interrompida por falhas de terceiros
.
3. Persistência Poliglota e Estado Temporário
Diferente do "core" financeiro (como contratos e comissões) que exige bancos SQL, o Offer Orchestrator Service utiliza NoSQL, especificamente Redis
.
Motivo: Ele precisa lidar com estados temporários de orquestração, controle de correlação entre mensagens, gerenciamento de timeouts e armazenamento rápido de respostas parciais
. O Redis oferece a baixa latência necessária para que a consulta de ofertas ocorra em tempo real
.
4. Integração com outros Microsserviços
O Orquestrador atua como uma ponte de inteligência entre a simulação e a escolha da proposta:
Bank Adapters: Isola o Orquestrador das particularidades técnicas (payloads e protocolos) de cada banco
.
Offer Ranking Service: Após consolidar as respostas, o Orquestrador envia os dados para este serviço, que permite ao banker ordenar as ofertas por menor taxa, maior comissão ou menor CET
.
Audit Service: Todas as tentativas de consulta e retornos gerenciados pelo Orquestrador são registrados para fins de auditoria e monitoramento de performance dos parceiros
.
Em resumo, o Offer Orchestrator é o componente que viabiliza a tese de autonomia do banker, permitindo que ele compare múltiplas instituições em uma única esteira digital sem sofrer com a fragmentação ou lentidão dos sistemas legados dos bancos
