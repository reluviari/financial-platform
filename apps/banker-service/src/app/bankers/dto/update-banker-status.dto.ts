import type { BankerStatus } from '@platform/domain-types';
import { IsEnum } from 'class-validator';

export class UpdateBankerStatusDto {
  @IsEnum(['active', 'blocked', 'suspended'])
  status!: BankerStatus;
}
