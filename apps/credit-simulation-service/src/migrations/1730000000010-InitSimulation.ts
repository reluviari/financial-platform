import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSimulation1730000000010 implements MigrationInterface {
  name = 'InitSimulation1730000000010';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS credit_simulations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        banker_id uuid NOT NULL,
        customer_id uuid NOT NULL,
        product_vertical varchar(64) NOT NULL DEFAULT 'vehicle-financing',
        requested_amount numeric(14,2) NOT NULL,
        desired_term_months int NOT NULL,
        vehicle jsonb NOT NULL,
        status varchar(32) NOT NULL DEFAULT 'awaiting-offers',
        correlation_id varchar(64) NOT NULL,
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
    await queryRunner.query(`DROP TABLE IF EXISTS credit_simulations;`);
  }
}
