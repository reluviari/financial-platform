Os requisitos funcionais (RF) definidos para o MVP da plataforma marketplace de originação de crédito detalham as capacidades que o sistema deve oferecer para atender bankers, instituições financeiras e clientes finais
.
Abaixo estão os requisitos consolidados:
Gestão e Catálogo
RF01 — Gestão de Bankers: O sistema deve permitir o cadastro de originadores, controle de perfil (admin/operacional), bloqueio de acesso por inadimplência e configuração de comissões customizadas
.
RF02 — Gestão de Instituições Financeiras: Capacidade de cadastrar bancos e fintechs parceiras, gerir as chaves de API para integração e configurar quais produtos cada instituição oferece
.
RF03 — Catálogo de Produtos: Permite o cadastro e a manutenção de produtos financeiros (taxas, prazos, limites), permitindo ativar ou desativar ofertas conforme a estratégia comercial. O catálogo deve considerar elegibilidade por perfil do banker, certificações e acordos comerciais, pois nem todos os bankers terão acesso a todos os produtos
.
Jornada de Crédito
RF04 — Gestão de Cliente Final: O banker deve poder cadastrar novos clientes ou selecionar clientes existentes para iniciar uma simulação
.
RF05 — Simulação de Crédito: O sistema deve capturar dados como valor desejado, prazo, finalidade e garantias (se houver) para gerar uma intenção de crédito
.
RF06 — Consulta de Ofertas: A plataforma deve consultar automaticamente as instituições financeiras parceiras e retornar as opções disponíveis em tempo real
.
RF07 — Ranking de Ofertas: Funcionalidade para ordenar os resultados por menor taxa, maior comissão para o banker ou menor Custo Efetivo Total (CET)
.
RF08 — Criação de Proposta: Após a escolha da oferta, o sistema deve permitir o envio de documentos e informações adicionais para análise formal do banco
.
RF09 — Contratação: Monitoramento do fluxo de assinatura e conclusão do contrato, registrando o sucesso da operação
.
Financeiro e Operacional
RF10 — Comissão: Cálculo automático do valor a receber pelo banker com base nas regras do produto e da instituição, mantendo um extrato de comissões pendentes e pagas
.
RF11 — Assinatura SaaS: Gestão da mensalidade paga pelo banker, incluindo controle de planos, cobrança e renovação automática
.
Integrações e Inteligência
RF12 — Integração com CRM: Sincronização assíncrona de leads, propostas e contratos fechados com o sistema de gestão de relacionamento
.
RF13 — Notificação: Disparo de avisos (como SMS) para a equipe comercial interna sempre que um contrato for finalizado com sucesso
.
RF14 — Business Intelligence (BI): Disponibilização de dados estruturados a cada 30 minutos, cobrindo o volume transacionado / Total Volume of Credit (TVC), funil de conversão e performance por banker ou produto
.
Além desses requisitos principais, a plataforma prevê o uso de Open Finance (conforme detalhado na Fase 6 do roadmap) para enriquecer o perfil de crédito do cliente mediante consentimento explícito, visando aumentar as taxas de aprovação