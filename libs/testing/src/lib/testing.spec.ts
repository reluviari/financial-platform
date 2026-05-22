import { createFakeClock, makeCorrelationId, sleep } from './testing';

describe('testing helpers', () => {
  it('generates prefixed correlation ids', () => {
    expect(makeCorrelationId().startsWith('test-')).toBe(true);
  });

  it('sleeps for the configured duration', async () => {
    const before = Date.now();
    await sleep(10);
    expect(Date.now() - before).toBeGreaterThanOrEqual(8);
  });

  it('advances a fake clock', () => {
    const clock = createFakeClock();
    const initial = clock.now().getTime();
    clock.advance(1000);
    expect(clock.now().getTime() - initial).toBe(1000);
  });
});
