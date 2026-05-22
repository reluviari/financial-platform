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
    institutionId: z.string(),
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
  CrmSync: 'platform.cmd.crm-sync',
  NotificationDispatch: 'platform.cmd.notification-dispatch',
} as const;

export const RabbitDLX = {
  RequestBankOffer: 'platform.dlx.request-bank-offer',
  CrmSync: 'platform.dlx.crm-sync',
  NotificationDispatch: 'platform.dlx.notification-dispatch',
} as const;

export type RequestBankOffer = z.infer<typeof RequestBankOfferV1>;
