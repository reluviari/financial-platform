/** Mask sensitive identifiers for logs, traces, and DLQ payloads (LGPD). */

export function maskCpf(cpf: string): string {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length < 4) return '***';
  return `***.***.***-${digits.slice(-2)}`;
}

export function maskCnpj(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, '');
  if (digits.length < 4) return '***';
  return `**.***.***/****-${digits.slice(-2)}`;
}

export function maskDocument(document: string, type: 'PF' | 'PJ'): string {
  return type === 'PJ' ? maskCnpj(document) : maskCpf(document);
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***@***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '***';
  return `****-${digits.slice(-4)}`;
}
