import type { BankerPlan, BankerProfile, BankerCertification } from '@platform/domain-types';
import { IsArray, IsEmail, IsEnum, IsOptional, IsString, Length } from 'class-validator';

export class CreateBankerDto {
  @IsEmail()
  email!: string;

  @IsString()
  @Length(11, 14)
  document!: string;

  @IsOptional()
  @IsEnum(['admin', 'operational'])
  profile?: BankerProfile;

  @IsOptional()
  @IsEnum(['free', 'basic', 'premium'])
  plan?: BankerPlan;

  @IsOptional()
  @IsString()
  tenant?: string;

  @IsOptional()
  @IsArray()
  certifications?: BankerCertification[];
}
