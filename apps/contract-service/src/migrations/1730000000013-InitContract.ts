import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitContract1730000000013 implements MigrationInterface {
  name = 'InitContract1730000000013';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS contracts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        proposal_id UUID NOT NULL UNIQUE,
        simulation_id UUID NOT NULL,
        offer_id VARCHAR(128) NOT NULL,
        banker_id UUID NOT NULL,
        customer_id UUID NOT NULL,
        institution_id UUID NOT NULL,
        product_vertical VARCHAR(64) NOT NULL DEFAULT 'vehicle-financing',
        contracted_amount NUMERIC(14,2) NOT NULL,
        term_months INT NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
        tenant VARCHAR(64) NOT NULL DEFAULT 'default',
        partner_signature_ref VARCHAR(128),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS contract_status_audit (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        contract_id UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
        previous_status VARCHAR(32) NOT NULL,
        new_status VARCHAR(32) NOT NULL,
        actor VARCHAR(64) NOT NULL DEFAULT 'system',
        reason VARCHAR(255),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_contracts_banker ON contracts(banker_id);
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
    await queryRunner.query(`DROP TABLE IF EXISTS outbox_events`);
    await queryRunner.query(`DROP TABLE IF EXISTS contract_status_audit`);
    await queryRunner.query(`DROP TABLE IF EXISTS contracts`);
  }
}
