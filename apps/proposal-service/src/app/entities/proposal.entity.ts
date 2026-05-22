import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProposalDocumentEntity } from './proposal-document.entity';

export type ProposalStatus =
  | 'DRAFT'
  | 'READY_FOR_SUBMISSION'
  | 'SUBMITTED'
  | 'IN_ANALYSIS'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

@Entity({ name: 'proposals' })
export class ProposalEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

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

  @Column({ type: 'varchar', length: 32, default: 'DRAFT' })
  status!: ProposalStatus;

  @Column({ type: 'varchar', length: 64, default: 'default' })
  tenant!: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  institutionVaultRef!: string | null;

  @Column({ type: 'jsonb', default: {} })
  offerSnapshot!: Record<string, unknown>;

  @OneToMany(() => ProposalDocumentEntity, (d) => d.proposal)
  documents!: ProposalDocumentEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
