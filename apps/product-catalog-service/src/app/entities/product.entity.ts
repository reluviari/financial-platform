import type { ProductCatalogStatus, ProductEligibilityRules, ProductVertical } from '@platform/domain-types';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'products' })
export class ProductEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 64 })
  vertical!: ProductVertical;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status!: ProductCatalogStatus;

  @Column({ type: 'numeric', precision: 8, scale: 4 })
  rateMin!: number;

  @Column({ type: 'numeric', precision: 8, scale: 4 })
  rateMax!: number;

  @Column({ type: 'int' })
  termMinMonths!: number;

  @Column({ type: 'int' })
  termMaxMonths!: number;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  valueMin!: number;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  valueMax!: number;

  @Column({ type: 'jsonb', default: {} })
  feeStructure!: Record<string, unknown>;

  @Column({ type: 'jsonb', default: {} })
  eligibilityRules!: ProductEligibilityRules;

  @Column({ type: 'jsonb', default: [] })
  institutionIds!: string[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
