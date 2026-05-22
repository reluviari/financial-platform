import {
  BankerCertification,
  BankerPlan,
  BankerProfile,
  BankerStatus,
  CommissionOverride,
} from '@platform/domain-types';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'bankers' })
export class BankerEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 14 })
  document!: string;

  @Column({ type: 'varchar', length: 20, default: 'operational' })
  profile!: BankerProfile;

  @Column({ type: 'varchar', length: 20, default: 'free' })
  plan!: BankerPlan;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status!: BankerStatus;

  @Column({ type: 'varchar', length: 64, default: 'default' })
  tenant!: string;

  @Column({ type: 'jsonb', default: [] })
  certifications!: BankerCertification[];

  @Column({ type: 'jsonb', default: [] })
  commissionOverrides!: CommissionOverride[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
