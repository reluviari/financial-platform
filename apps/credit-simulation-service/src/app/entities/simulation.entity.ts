import type { CreditSimulationStatus } from '@platform/domain-types';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'credit_simulations' })
export class SimulationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  bankerId!: string;

  @Column({ type: 'uuid' })
  customerId!: string;

  @Column({ type: 'varchar', length: 64, default: 'vehicle-financing' })
  productVertical!: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  requestedAmount!: number;

  @Column({ type: 'int' })
  desiredTermMonths!: number;

  @Column({ type: 'jsonb' })
  vehicle!: {
    brand: string;
    model: string;
    year: number;
    assetValue: number;
  };

  @Column({ type: 'varchar', length: 32, default: 'awaiting-offers' })
  status!: CreditSimulationStatus;

  @Column({ type: 'varchar', length: 64 })
  correlationId!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
