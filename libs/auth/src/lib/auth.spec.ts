import { assertTenantMatch, hasScope, KnownScopes, requireScope } from './auth';

const baseClaims = {
  sub: 'user-1',
  bankerId: 'b-1',
  tenant: 'default',
  scopes: [KnownScopes.bankerRead, KnownScopes.simulationWrite],
};

describe('auth', () => {
  it('checks scope membership', () => {
    expect(hasScope(baseClaims, KnownScopes.bankerRead)).toBe(true);
    expect(hasScope(baseClaims, KnownScopes.contractSign)).toBe(false);
  });

  it('throws on missing scope', () => {
    expect(() => requireScope(baseClaims, KnownScopes.contractSign)).toThrow();
    expect(() => requireScope(baseClaims, KnownScopes.bankerRead)).not.toThrow();
  });

  it('enforces tenant match', () => {
    expect(() => assertTenantMatch(baseClaims, 'default')).not.toThrow();
    expect(() => assertTenantMatch(baseClaims, 'other')).toThrow();
  });
});
