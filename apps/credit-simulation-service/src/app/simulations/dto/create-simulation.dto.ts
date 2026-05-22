import { IsInt, IsNumber, IsObject, IsUUID, Min } from 'class-validator';

export class VehicleDto {
  brand!: string;
  model!: string;
  year!: number;
  assetValue!: number;
}

export class CreateSimulationDto {
  @IsUUID()
  bankerId!: string;

  @IsUUID()
  customerId!: string;

  @IsNumber()
  @Min(1000)
  requestedAmount!: number;

  @IsInt()
  @Min(1)
  desiredTermMonths!: number;

  @IsObject()
  vehicle!: VehicleDto;
}
