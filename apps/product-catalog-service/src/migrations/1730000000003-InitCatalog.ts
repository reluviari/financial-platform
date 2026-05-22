import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitCatalog1730000000003 implements MigrationInterface {
  name = 'InitCatalog1730000000003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS products (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(255) NOT NULL,
        vertical varchar(64) NOT NULL,
        status varchar(20) NOT NULL DEFAULT 'active',
        rate_min numeric(8,4) NOT NULL,
        rate_max numeric(8,4) NOT NULL,
        term_min_months int NOT NULL,
        term_max_months int NOT NULL,
        value_min numeric(14,2) NOT NULL,
        value_max numeric(14,2) NOT NULL,
        fee_structure jsonb NOT NULL DEFAULT '{}',
        eligibility_rules jsonb NOT NULL DEFAULT '{}',
        institution_ids jsonb NOT NULL DEFAULT '[]',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS outbox_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        aggregate_type varchar(120) NOT NULL,
        aggregate_id uuid NOT NULL,
        event_name varchar(120) NOT NULL,
        event_version varchar(20) NOT NULL DEFAULT 'v1',
        tenant varchar(64) NOT NULL DEFAULT 'default',
        correlation_id varchar(64) NOT NULL,
        topic varchar(120) NOT NULL,
        payload jsonb NOT NULL,
        status varchar(20) NOT NULL DEFAULT 'pending',
        last_error text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        published_at timestamptz
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_outbox_status_created ON outbox_events (status, created_at);`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS outbox_events;`);
    await queryRunner.query(`DROP TABLE IF EXISTS products;`);
  }
}
