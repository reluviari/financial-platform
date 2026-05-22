import { buildTypeOrmOptions, resolveDatabaseName } from './persistence';

describe('persistence', () => {
  it('resolves database name from env key', () => {
    process.env['POSTGRES_DB_BANKER'] = 'platform_banker';
    expect(resolveDatabaseName('banker-service')).toBe('platform_banker');
    delete process.env['POSTGRES_DB_BANKER'];
  });

  it('builds postgres options', () => {
    const opts = buildTypeOrmOptions({
      serviceName: 'banker-service',
      entities: [],
    });
    expect(opts.type).toBe('postgres');
    expect(opts.synchronize).toBe(false);
  });
});
