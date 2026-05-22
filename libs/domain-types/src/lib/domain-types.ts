export type Tenant = string;

export type CustomerType = 'PF' | 'PJ';

export type ProductVertical =
  | 'vehicle-financing'
  | 'real-estate-credit'
  | 'home-equity'
  | 'consortium'
  | 'pf-pj-credit';

export type CreditSimulationStatus =
  | 'pending'
  | 'awaiting-offers'
  | 'offers-received'
  | 'expired';

export type ProposalStatus =
  | 'draft'
  | 'submitted'
  | 'under-analysis'
  | 'approved'
  | 'rejected'
  | 'canceled';

export type ContractStatus =
  | 'pending-signature'
  | 'signed'
  | 'active'
  | 'completed'
  | 'distrato';

export type CommissionStatus =
  | 'projected'
  | 'confirmed'
  | 'paid'
  | 'reversed';

export interface MoneyBRL {
  amount: number;
  currency: 'BRL';
}

export interface Offer {
  offerId: string;
  institutionId: string;
  institutionName: string;
  productId: string;
  ratePercent: number;
  cetPercent: number;
  termMonths: number;
  monthlyPayment: MoneyBRL;
  bankerCommissionPercent: number;
  expiresAt: string;
}

export interface BankerContext {
  bankerId: string;
  tenant: Tenant;
  planId: string;
  enabledProducts: ProductVertical[];
}
