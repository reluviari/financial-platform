const PROPOSAL_LABELS: Record<string, string> = {
  DRAFT: 'Rascunho',
  READY_FOR_SUBMISSION: 'Pronta para envio',
  SUBMITTED: 'Enviada ao parceiro',
  IN_ANALYSIS: 'Em análise',
  APPROVED: 'Aprovada',
  REJECTED: 'Recusada',
  CANCELLED: 'Cancelada',
};

const CONTRACT_LABELS: Record<string, string> = {
  DRAFT: 'Rascunho',
  SIGNATURE_PENDING: 'Aguardando assinatura',
  SIGNED: 'Assinado',
  ACTIVE: 'Contrato ativo',
  CANCELLED: 'Cancelado',
};

export function proposalStatusLabel(status: string): string {
  return PROPOSAL_LABELS[status] ?? status;
}

export function contractStatusLabel(status: string): string {
  return CONTRACT_LABELS[status] ?? status;
}
