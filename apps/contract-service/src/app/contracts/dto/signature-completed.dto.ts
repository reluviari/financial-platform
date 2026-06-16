import { IsString, MinLength } from 'class-validator';

export class SignatureCompletedDto {
  @IsString()
  @MinLength(1)
  partnerReference!: string;

  @IsString()
  status!: string;
}
