export interface BankerJwtClaims {
  sub: string;
  bankerId: string;
  tenant: string;
  scopes: string[];
  exp?: number;
  iat?: number;
}

export const KnownScopes = {
  bankerRead: 'banker:read',
  bankerWrite: 'banker:write',
  simulationWrite: 'simulation:write',
  proposalCreate: 'proposal:create',
  contractSign: 'contract:sign',
} as const;

export function hasScope(claims: BankerJwtClaims, scope: string): boolean {
  return claims.scopes.includes(scope);
}

export function requireScope(claims: BankerJwtClaims, scope: string): void {
  if (!hasScope(claims, scope)) {
    throw new Error(`Missing required scope: ${scope}`);
  }
}

export function assertTenantMatch(claims: BankerJwtClaims, tenant: string): void {
  if (claims.tenant !== tenant) {
    throw new Error(`Tenant mismatch: ${claims.tenant} vs ${tenant}`);
  }
}
