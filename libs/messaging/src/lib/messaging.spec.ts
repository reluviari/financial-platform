import { RabbitQueues } from '@platform/command-schemas';

describe('messaging lib', () => {
  it('uses per-adapter offer queues', () => {
    expect(RabbitQueues.RequestBankOfferVehicleMockA).toContain('vehicle-mock-a');
    expect(RabbitQueues.RequestBankOfferVehicleMockB).toContain('vehicle-mock-b');
  });
});
