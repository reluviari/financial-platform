import type { ProductEligibilityRules, ProductVertical } from '@platform/domain-types';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  name!: string;

  @IsString()
  vertical!: ProductVertical;

  @IsNumber()
  @Min(0)
  rateMin!: number;

  @IsNumber()
  @Min(0)
  rateMax!: number;

  @IsNumber()
  @Min(1)
  termMinMonths!: number;

  @IsNumber()
  @Min(1)
  termMaxMonths!: number;

  @IsNumber()
  @Min(0)
  valueMin!: number;

  @IsNumber()
  @Min(0)
  valueMax!: number;

  @IsOptional()
  @IsObject()
  feeStructure?: Record<string, unknown>;

  @IsObject()
  eligibilityRules!: ProductEligibilityRules;

  @IsArray()
  @IsUUID('4', { each: true })
  institutionIds!: string[];
}
