import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { KafkaTopics } from '@platform/event-schemas';
import { OutboxService } from '@platform/outbox';
import { DataSource, Repository } from 'typeorm';
import { SimulationEntity } from '../entities/simulation.entity';
import { CreateSimulationDto } from './dto/create-simulation.dto';

@Injectable()
export class SimulationsService {
  constructor(
    @InjectRepository(SimulationEntity)
    private readonly simulations: Repository<SimulationEntity>,
    private readonly outbox: OutboxService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateSimulationDto, correlationId: string): Promise<SimulationEntity> {
    const saved = await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(SimulationEntity);
      const simulation = repo.create({
        bankerId: dto.bankerId,
        customerId: dto.customerId,
        productVertical: 'vehicle-financing',
        requestedAmount: dto.requestedAmount,
        desiredTermMonths: dto.desiredTermMonths,
        vehicle: dto.vehicle,
        status: 'awaiting-offers',
        correlationId,
      });
      const row = await repo.save(simulation);
      await this.outbox.enqueue(
        {
          aggregateType: 'CreditSimulation',
          aggregateId: row.id,
          eventName: 'CreditSimulationCreated',
          topic: KafkaTopics.CreditSimulation,
          tenant: 'default',
          correlationId,
          payload: {
            simulationId: row.id,
            bankerId: row.bankerId,
            customerId: row.customerId,
            productVertical: row.productVertical,
            requestedAmount: Number(row.requestedAmount),
            desiredTermMonths: row.desiredTermMonths,
            vehicle: row.vehicle,
          },
        },
        manager,
      );
      return row;
    });

    return saved;
  }

  async findById(id: string): Promise<SimulationEntity | null> {
    return this.simulations.findOne({ where: { id } });
  }
}
