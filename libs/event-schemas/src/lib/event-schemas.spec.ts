import { randomUUID } from 'node:crypto';
import { CreditSimulationCreatedV1, KafkaTopics } from './event-schemas';

describe('event-schemas', () => {
  it('accepts a valid CreditSimulationCreated event', () => {
    const sample = {
      eventId: randomUUID(),
      eventName: 'CreditSimulationCreated' as const,
      eventVersion: 'v1' as const,
      occurredAt: new Date().toISOString(),
      tenant: 'default',
      correlationId: 'corr-1',
      payload: {
        simulationId: randomUUID(),
        bankerId: 'b-1',
        customerId: 'c-1',
        productVertical: 'vehicle-financing' as const,
        requestedAmount: 50000,
        desiredTermMonths: 48,
        vehicle: { brand: 'Fiat', model: 'Argo', year: 2023, assetValue: 70000 },
      },
    };
    expect(() => CreditSimulationCreatedV1.parse(sample)).not.toThrow();
  });

  it('exposes versioned Kafka topics', () => {
    expect(KafkaTopics.CreditSimulation).toBe('platform.credit-simulation.v1');
    expect(KafkaTopics.Offers).toBe('platform.offers.v1');
  });
});
