import { IsArray, IsInt, IsObject, IsOptional, IsString, Length, Min } from 'class-validator';

export class CreateInstitutionDto {
  @IsString()
  name!: string;

  @IsString()
  @Length(14, 14)
  document!: string;

  @IsArray()
  @IsString({ each: true })
  supportedProducts!: string[];

  @IsString()
  credentialVaultRef!: string;

  @IsOptional()
  @IsInt()
  @Min(100)
  slaTargetMs?: number;

  @IsOptional()
  @IsObject()
  commercialAgreement?: Record<string, unknown>;
}
