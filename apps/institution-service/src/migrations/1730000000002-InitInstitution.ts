import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitInstitution1730000000002 implements MigrationInterface {
  name = 'InitInstitution1730000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS institutions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(255) NOT NULL,
        document varchar(14) NOT NULL,
        status varchar(20) NOT NULL DEFAULT 'active',
        supported_products jsonb NOT NULL DEFAULT '[]',
        commercial_agreement jsonb NOT NULL DEFAULT '{}',
        credential_vault_ref varchar(255) NOT NULL,
        sla_target_ms int NOT NULL DEFAULT 1500,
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
    await queryRunner.query(`DROP TABLE IF EXISTS institutions;`);
  }
}
