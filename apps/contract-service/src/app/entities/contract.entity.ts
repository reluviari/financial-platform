import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ContractStatusAuditEntity } from './contract-status-audit.entity';

export type ContractStatus =
  | 'DRAFT'
  | 'SIGNATURE_PENDING'
  | 'SIGNED'
  | 'ACTIVE'
  | 'CANCELLED';

@Entity({ name: 'contracts' })
export class ContractEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'uuid' })
  proposalId!: string;

  @Column({ type: 'uuid' })
  simulationId!: string;

  @Column({ type: 'varchar', length: 128 })
  offerId!: string;

  @Column({ type: 'uuid' })
  bankerId!: string;

  @Column({ type: 'uuid' })
  customerId!: string;

  @Column({ type: 'uuid' })
  institutionId!: string;

  @Column({ type: 'varchar', length: 64, default: 'vehicle-financing' })
  productVertical!: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  contractedAmount!: string;

  @Column({ type: 'int' })
  termMonths!: number;

  @Column({ type: 'varchar', length: 32, default: 'DRAFT' })
  status!: ContractStatus;

  @Column({ type: 'varchar', length: 64, default: 'default' })
  tenant!: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  partnerSignatureRef!: string | null;

  @OneToMany(() => ContractStatusAuditEntity, (a) => a.contract)
  auditTrail!: ContractStatusAuditEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
