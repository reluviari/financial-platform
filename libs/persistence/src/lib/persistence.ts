import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DefaultNamingStrategy, type NamingStrategyInterface } from 'typeorm';
import { snakeCase } from 'typeorm/util/StringUtils';

/** Maps entity property names (camelCase) to migration column names (snake_case). */
class SnakeNamingStrategy
  extends DefaultNamingStrategy
  implements NamingStrategyInterface
{
  override columnName(
    propertyName: string,
    customName: string,
    embeddedPrefixes: string[],
  ): string {
    return customName ?? snakeCase(propertyName);
  }

  override relationName(propertyName: string): string {
    return snakeCase(propertyName);
  }
}

export interface ServiceDatabaseConfig {
  serviceName: string;
  entities: TypeOrmModuleOptions['entities'];
  migrations?: TypeOrmModuleOptions['migrations'];
  migrationsRun?: boolean;
}

const DB_ENV_KEYS: Record<string, string> = {
  'banker-service': 'POSTGRES_DB_BANKER',
  'institution-service': 'POSTGRES_DB_INSTITUTION',
  'product-catalog-service': 'POSTGRES_DB_CATALOG',
  'customer-service': 'POSTGRES_DB_CUSTOMER',
  'credit-simulation-service': 'POSTGRES_DB_SIMULATION',
  'offer-ranking-service': 'POSTGRES_DB_RANKING',
  'proposal-service': 'POSTGRES_DB_PROPOSAL',
  'contract-service': 'POSTGRES_DB_CONTRACT',
};

export function resolveDatabaseName(serviceName: string): string {
  const envKey = DB_ENV_KEYS[serviceName];
  const fromEnv = envKey ? process.env[envKey] : undefined;
  if (fromEnv) return fromEnv;
  return `platform_${serviceName.replace(/-service$/, '').replace(/-/g, '_')}`;
}

export function buildTypeOrmOptions(config: ServiceDatabaseConfig): TypeOrmModuleOptions {
  const host = process.env['POSTGRES_HOST'] ?? 'localhost';
  const port = Number(process.env['POSTGRES_PORT'] ?? 5432);
  const username = process.env['POSTGRES_USER'] ?? 'platform';
  const password = process.env['POSTGRES_PASSWORD'] ?? 'platform';
  const database = resolveDatabaseName(config.serviceName);
  const isDev = process.env['NODE_ENV'] !== 'production';

  return {
    type: 'postgres',
    host,
    port,
    username,
    password,
    database,
    entities: config.entities,
    migrations: config.migrations,
    migrationsRun: config.migrationsRun ?? isDev,
    synchronize: false,
    namingStrategy: new SnakeNamingStrategy(),
    logging: isDev && process.env['TYPEORM_LOGGING'] === 'true',
  };
}

export function platformDatabaseModule(config: ServiceDatabaseConfig) {
  return TypeOrmModule.forRoot(buildTypeOrmOptions(config));
}
