import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitProposal1730000000012 implements MigrationInterface {
  name = 'InitProposal1730000000012';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS proposals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        simulation_id UUID NOT NULL,
        offer_id VARCHAR(128) NOT NULL,
        banker_id UUID NOT NULL,
        customer_id UUID NOT NULL,
        institution_id UUID NOT NULL,
        product_vertical VARCHAR(64) NOT NULL DEFAULT 'vehicle-financing',
        status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
        tenant VARCHAR(64) NOT NULL DEFAULT 'default',
        institution_vault_ref VARCHAR(128),
        offer_snapshot JSONB NOT NULL DEFAULT '{}',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS proposal_documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
        document_type VARCHAR(64) NOT NULL,
        storage_key VARCHAR(512) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        mime_type VARCHAR(128) NOT NULL,
        size_bytes INT NOT NULL,
        content_hash VARCHAR(128),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_proposals_banker ON proposals(banker_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS proposal_documents`);
    await queryRunner.query(`DROP TABLE IF EXISTS proposals`);
  }
}
