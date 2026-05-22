import { IsObject, IsString, IsUUID } from 'class-validator';

export class CreateProposalDto {
  @IsUUID()
  simulationId!: string;

  @IsString()
  offerId!: string;

  @IsUUID()
  bankerId!: string;

  @IsUUID()
  customerId!: string;

  @IsUUID()
  institutionId!: string;

  @IsString()
  institutionVaultRef!: string;

  @IsObject()
  offerSnapshot!: Record<string, unknown>;
}
