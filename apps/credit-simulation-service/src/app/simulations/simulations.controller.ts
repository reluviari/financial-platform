import { Body, Controller, Get, Headers, NotFoundException, Param, Post } from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { CreateSimulationDto } from './dto/create-simulation.dto';
import { SimulationsService } from './simulations.service';

@Controller('api/v1/simulations')
export class SimulationsController {
  constructor(private readonly simulations: SimulationsService) {}

  @Post()
  async create(
    @Body() dto: CreateSimulationDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const raw = headers[CORRELATION_HEADER];
    const correlationId =
      typeof raw === 'string' ? raw : Array.isArray(raw) && raw[0] ? raw[0] : randomUUID();
    const simulation = await this.simulations.create(dto, correlationId);
    return {
      id: simulation.id,
      status: simulation.status,
      bankerId: simulation.bankerId,
      customerId: simulation.customerId,
      correlationId: simulation.correlationId,
    };
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    const simulation = await this.simulations.findById(id);
    if (!simulation) throw new NotFoundException('Simulation not found');
    return simulation;
  }
}
