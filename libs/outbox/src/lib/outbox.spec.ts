import { outbox } from './outbox';

describe('outbox', () => {
  it('should work', () => {
    expect(outbox()).toEqual('outbox');
  });
});
