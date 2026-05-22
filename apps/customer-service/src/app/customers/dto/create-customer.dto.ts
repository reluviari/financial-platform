import type { CustomerType } from '@platform/domain-types';
import { IsEmail, IsEnum, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateCustomerDto {
  @IsUUID()
  bankerId!: string;

  @IsEnum(['PF', 'PJ'])
  type!: CustomerType;

  @IsString()
  @Length(11, 14)
  document!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  tenant?: string;
}
