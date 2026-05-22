export type BankerPlan = 'free' | 'basic' | 'premium';

export type BankerProfile = 'admin' | 'operational';

export type BankerStatus = 'active' | 'blocked' | 'suspended';

export type CertificationType = 'CPA-10' | 'AAI' | 'CRECI';

export type InstitutionStatus = 'active' | 'inactive';

export type ProductCatalogStatus = 'active' | 'inactive';

export interface BankerCertification {
  type: CertificationType;
  issuedAt: string;
  expiresAt: string;
}

export interface CommissionOverride {
  productVertical?: string;
  institutionId?: string;
  commissionPercent: number;
}

export interface ProductEligibilityRules {
  requiredCertifications: CertificationType[];
  allowedPlans: BankerPlan[];
  agreementTypes?: string[];
}

/** ADR-0023: verticals enabled per plan */
export const PLAN_VERTICALS: Record<BankerPlan, string[]> = {
  free: ['vehicle-financing'],
  basic: ['vehicle-financing', 'pf-pj-credit'],
  premium: [
    'vehicle-financing',
    'real-estate-credit',
    'home-equity',
    'consortium',
    'pf-pj-credit',
  ],
};

/** ADR-0024: default cert requirements per vertical (catalog may override) */
export const VERTICAL_DEFAULT_CERTS: Record<string, CertificationType[]> = {
  'vehicle-financing': ['CPA-10'],
  'pf-pj-credit': ['CPA-10'],
  'real-estate-credit': ['CRECI'],
  'home-equity': ['CRECI'],
  consortium: ['CPA-10'],
};
