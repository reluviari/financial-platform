import { z } from 'zod';

const eventEnvelope = <TName extends string, TPayload extends z.ZodTypeAny>(
  name: TName,
  payload: TPayload,
) =>
  z.object({
    eventId: z.string().uuid(),
    eventName: z.literal(name),
    eventVersion: z.literal('v1'),
    occurredAt: z.string().datetime(),
    tenant: z.string(),
    correlationId: z.string(),
    payload,
  });

export const CreditSimulationCreatedV1 = eventEnvelope(
  'CreditSimulationCreated',
  z.object({
    simulationId: z.string().uuid(),
    bankerId: z.string(),
    customerId: z.string(),
    productVertical: z.literal('vehicle-financing'),
    requestedAmount: z.number().positive(),
    desiredTermMonths: z.number().int().positive(),
    vehicle: z.object({
      brand: z.string(),
      model: z.string(),
      year: z.number().int(),
      assetValue: z.number().positive(),
    }),
  }),
);

export const OfferReceivedV1 = eventEnvelope(
  'OfferReceived',
  z.object({
    simulationId: z.string().uuid(),
    offerId: z.string().uuid(),
    institutionId: z.string(),
    institutionName: z.string(),
    ratePercent: z.number(),
    cetPercent: z.number(),
    termMonths: z.number().int().positive(),
    monthlyPaymentAmount: z.number().positive(),
    bankerCommissionPercent: z.number(),
    expiresAt: z.string().datetime(),
  }),
);

export const ProposalCreatedV1 = eventEnvelope(
  'ProposalCreated',
  z.object({
    proposalId: z.string().uuid(),
    simulationId: z.string().uuid(),
    offerId: z.string(),
    bankerId: z.string().uuid(),
    customerId: z.string().uuid(),
    institutionId: z.string().uuid(),
    productVertical: z.literal('vehicle-financing'),
  }),
);

export const ProposalSubmittedV1 = eventEnvelope(
  'ProposalSubmitted',
  z.object({
    proposalId: z.string().uuid(),
    simulationId: z.string().uuid(),
    institutionId: z.string().uuid(),
  }),
);

export const ProposalStatusChangedV1 = eventEnvelope(
  'ProposalStatusChanged',
  z.object({
    proposalId: z.string().uuid(),
    previousStatus: z.string(),
    newStatus: z.string(),
  }),
);

export const ProposalApprovedV1 = eventEnvelope(
  'ProposalApproved',
  z.object({
    proposalId: z.string().uuid(),
    simulationId: z.string().uuid(),
    offerId: z.string(),
    bankerId: z.string().uuid(),
    customerId: z.string().uuid(),
    institutionId: z.string().uuid(),
    productVertical: z.literal('vehicle-financing'),
    contractedAmount: z.number().positive(),
    termMonths: z.number().int().positive(),
  }),
);

export const ContractCreatedV1 = eventEnvelope(
  'ContractCreated',
  z.object({
    contractId: z.string().uuid(),
    proposalId: z.string().uuid(),
    bankerId: z.string(),
    institutionId: z.string(),
    contractedAmount: z.number().positive(),
  }),
);

export const ContractSignedV1 = eventEnvelope(
  'ContractSigned',
  z.object({
    contractId: z.string().uuid(),
    proposalId: z.string().uuid(),
    bankerId: z.string().uuid(),
    partnerSignatureRef: z.string(),
    signedAt: z.string().datetime(),
  }),
);

export const ContractStatusChangedV1 = eventEnvelope(
  'ContractStatusChanged',
  z.object({
    contractId: z.string().uuid(),
    previousStatus: z.string(),
    newStatus: z.string(),
  }),
);

export const BankerCreatedV1 = eventEnvelope(
  'BankerCreated',
  z.object({
    bankerId: z.string().uuid(),
    email: z.string().email(),
    plan: z.enum(['free', 'basic', 'premium']),
    status: z.enum(['active', 'blocked', 'suspended']),
  }),
);

export const BankerStatusChangedV1 = eventEnvelope(
  'BankerStatusChanged',
  z.object({
    bankerId: z.string().uuid(),
    previousStatus: z.enum(['active', 'blocked', 'suspended']),
    newStatus: z.enum(['active', 'blocked', 'suspended']),
  }),
);

export const InstitutionRegisteredV1 = eventEnvelope(
  'InstitutionRegistered',
  z.object({
    institutionId: z.string().uuid(),
    name: z.string(),
    status: z.enum(['active', 'inactive']),
    supportedProducts: z.array(z.string()),
  }),
);

export const ProductActivatedV1 = eventEnvelope(
  'ProductActivated',
  z.object({
    productId: z.string().uuid(),
    vertical: z.string(),
    institutionIds: z.array(z.string().uuid()),
  }),
);

export const CustomerCreatedV1 = eventEnvelope(
  'CustomerCreated',
  z.object({
    customerId: z.string().uuid(),
    bankerId: z.string().uuid(),
    type: z.enum(['PF', 'PJ']),
  }),
);

export const KafkaTopics = {
  CreditSimulation: 'platform.credit-simulation.v1',
  Offers: 'platform.offers.v1',
  Proposals: 'platform.proposals.v1',
  Contracts: 'platform.contracts.v1',
  Banker: 'platform.banker.v1',
  Institution: 'platform.institution.v1',
  Catalog: 'platform.catalog.v1',
  Customer: 'platform.customer.v1',
} as const;

export type CreditSimulationCreated = z.infer<typeof CreditSimulationCreatedV1>;
export type OfferReceived = z.infer<typeof OfferReceivedV1>;
export type ProposalCreated = z.infer<typeof ProposalCreatedV1>;
export type ProposalSubmitted = z.infer<typeof ProposalSubmittedV1>;
export type ProposalStatusChanged = z.infer<typeof ProposalStatusChangedV1>;
export type ProposalApproved = z.infer<typeof ProposalApprovedV1>;
export type ContractCreated = z.infer<typeof ContractCreatedV1>;
export type ContractSigned = z.infer<typeof ContractSignedV1>;
export type ContractStatusChanged = z.infer<typeof ContractStatusChangedV1>;
export type BankerCreated = z.infer<typeof BankerCreatedV1>;
export type BankerStatusChanged = z.infer<typeof BankerStatusChangedV1>;
export type InstitutionRegistered = z.infer<typeof InstitutionRegisteredV1>;
export type ProductActivated = z.infer<typeof ProductActivatedV1>;
export type CustomerCreated = z.infer<typeof CustomerCreatedV1>;
