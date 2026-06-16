import { z } from 'zod';

const commandEnvelope = <TName extends string, TPayload extends z.ZodTypeAny>(
  name: TName,
  payload: TPayload,
) =>
  z.object({
    commandId: z.string().uuid(),
    commandName: z.literal(name),
    commandVersion: z.literal('v1'),
    issuedAt: z.string().datetime(),
    tenant: z.string(),
    correlationId: z.string(),
    payload,
  });

export const RequestBankOfferV1 = commandEnvelope(
  'RequestBankOffer',
  z.object({
    simulationId: z.string().uuid(),
    institutionId: z.string().uuid(),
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
    timeoutMs: z.number().int().positive().default(1500),
  }),
);

export const RabbitQueues = {
  RequestBankOffer: 'platform.cmd.request-bank-offer',
  RequestBankOfferVehicleMockA: 'platform.cmd.request-bank-offer.vehicle-mock-a',
  RequestBankOfferVehicleMockB: 'platform.cmd.request-bank-offer.vehicle-mock-b',
  SubmitProposal: 'platform.cmd.submit-proposal',
  SubmitProposalVehicleMockA: 'platform.cmd.submit-proposal.vehicle-mock-a',
  SubmitProposalVehicleMockB: 'platform.cmd.submit-proposal.vehicle-mock-b',
  RequestSignature: 'platform.cmd.request-signature.mock',
  CrmSync: 'platform.cmd.crm-sync',
  NotificationDispatch: 'platform.cmd.notification-dispatch',
} as const;

export const RabbitDLX = {
  RequestBankOffer: 'platform.dlx.request-bank-offer',
  RequestBankOfferVehicleMockA: 'platform.dlx.request-bank-offer.vehicle-mock-a',
  RequestBankOfferVehicleMockB: 'platform.dlx.request-bank-offer.vehicle-mock-b',
  SubmitProposal: 'platform.dlx.submit-proposal',
  RequestSignature: 'platform.dlx.request-signature.mock',
  CrmSync: 'platform.dlx.crm-sync',
  NotificationDispatch: 'platform.dlx.notification-dispatch',
} as const;

/** Maps institution credential vault ref to dedicated adapter command queue. */
export const institutionQueueByVaultRef: Record<string, string> = {
  INSTITUTION_VEHICLE_MOCK_A_API_KEY: RabbitQueues.RequestBankOfferVehicleMockA,
  INSTITUTION_VEHICLE_MOCK_B_API_KEY: RabbitQueues.RequestBankOfferVehicleMockB,
};

export const submitProposalQueueByVaultRef: Record<string, string> = {
  INSTITUTION_VEHICLE_MOCK_A_API_KEY: RabbitQueues.SubmitProposalVehicleMockA,
  INSTITUTION_VEHICLE_MOCK_B_API_KEY: RabbitQueues.SubmitProposalVehicleMockB,
};

export const SubmitProposalV1 = commandEnvelope(
  'SubmitProposal',
  z.object({
    proposalId: z.string().uuid(),
    simulationId: z.string().uuid(),
    offerId: z.string(),
    institutionId: z.string().uuid(),
    bankerId: z.string().uuid(),
    customerId: z.string().uuid(),
    productVertical: z.literal('vehicle-financing'),
    idempotencyKey: z.string().uuid(),
  }),
);

export const RequestSignatureV1 = commandEnvelope(
  'RequestSignature',
  z.object({
    contractId: z.string().uuid(),
    proposalId: z.string().uuid(),
    bankerId: z.string().uuid(),
    customerId: z.string().uuid(),
    callbackUrl: z.string().url(),
    idempotencyKey: z.string().uuid(),
  }),
);

export type RequestBankOffer = z.infer<typeof RequestBankOfferV1>;
export type SubmitProposal = z.infer<typeof SubmitProposalV1>;
export type RequestSignature = z.infer<typeof RequestSignatureV1>;
