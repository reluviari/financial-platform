import type { InstitutionStatus } from '@platform/domain-types';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'institutions' })
export class InstitutionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 14 })
  document!: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status!: InstitutionStatus;

  @Column({ type: 'jsonb', default: [] })
  supportedProducts!: string[];

  @Column({ type: 'jsonb', default: {} })
  commercialAgreement!: Record<string, unknown>;

  /** ADR-0022: env key name in dev, Secrets Manager path in prod — never raw secret */
  @Column({ type: 'varchar', length: 255 })
  credentialVaultRef!: string;

  @Column({ type: 'int', default: 1500 })
  slaTargetMs!: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
