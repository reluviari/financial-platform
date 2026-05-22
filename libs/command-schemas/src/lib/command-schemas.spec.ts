import { randomUUID } from 'node:crypto';
import { RabbitDLX, RabbitQueues, RequestBankOfferV1 } from './command-schemas';

describe('command-schemas', () => {
  it('validates a RequestBankOffer command', () => {
    const cmd = {
      commandId: randomUUID(),
      commandName: 'RequestBankOffer' as const,
      commandVersion: 'v1' as const,
      issuedAt: new Date().toISOString(),
      tenant: 'default',
      correlationId: 'corr-1',
      payload: {
        simulationId: randomUUID(),
        institutionId: randomUUID(),
        bankerId: randomUUID(),
        customerId: randomUUID(),
        productVertical: 'vehicle-financing' as const,
        requestedAmount: 50000,
        desiredTermMonths: 48,
        vehicle: { brand: 'Fiat', model: 'Argo', year: 2023, assetValue: 70000 },
        timeoutMs: 1500,
      },
    };
    expect(() => RequestBankOfferV1.parse(cmd)).not.toThrow();
  });

  it('exposes work-queue names with DLX siblings', () => {
    expect(RabbitQueues.RequestBankOffer).toBe('platform.cmd.request-bank-offer');
    expect(RabbitDLX.RequestBankOffer).toBe('platform.dlx.request-bank-offer');
  });
});
