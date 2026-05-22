import { maskCnpj, maskCpf, maskDocument, maskEmail, maskPhone } from './pii';

describe('pii masking', () => {
  it('masks CPF', () => {
    expect(maskCpf('12345678901')).toBe('***.***.***-01');
  });

  it('masks CNPJ', () => {
    expect(maskCnpj('12345678000199')).toContain('****-99');
  });

  it('masks by customer type', () => {
    expect(maskDocument('12345678901', 'PF')).toContain('-01');
    expect(maskDocument('12345678000199', 'PJ')).toContain('****');
  });

  it('masks email and phone', () => {
    expect(maskEmail('admin@platform.com')).toBe('ad***@platform.com');
    expect(maskPhone('11987654321')).toBe('****-4321');
  });
});
