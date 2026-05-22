import type { Offer, ProductVertical } from './domain-types';

describe('domain-types', () => {
  it('compiles a valid Offer literal', () => {
    const offer: Offer = {
      offerId: 'o-1',
      institutionId: 'inst-a',
      institutionName: 'BancoVeicA',
      productId: 'prod-vehicle',
      ratePercent: 1.25,
      cetPercent: 1.6,
      termMonths: 48,
      monthlyPayment: { amount: 1500, currency: 'BRL' },
      bankerCommissionPercent: 1.5,
      expiresAt: new Date().toISOString(),
    };
    expect(offer.monthlyPayment.currency).toBe('BRL');
  });

  it('vertical literal types are constrained', () => {
    const vertical: ProductVertical = 'vehicle-financing';
    expect(vertical).toBe('vehicle-financing');
  });
});
