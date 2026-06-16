import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { ContractEntity, ContractStatus } from './contract.entity';

@Entity({ name: 'contract_status_audit' })
export class ContractStatusAuditEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  contractId!: string;

  @ManyToOne('ContractEntity', (c: ContractEntity) => c.auditTrail, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'contract_id' })
  contract!: ContractEntity;

  @Column({ type: 'varchar', length: 32 })
  previousStatus!: ContractStatus;

  @Column({ type: 'varchar', length: 32 })
  newStatus!: ContractStatus;

  @Column({ type: 'varchar', length: 64, default: 'system' })
  actor!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  reason!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
