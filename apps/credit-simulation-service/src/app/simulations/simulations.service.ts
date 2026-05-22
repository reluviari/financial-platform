import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { KafkaTopics } from '@platform/event-schemas';
import { OutboxService } from '@platform/outbox';
import axios from 'axios';
import { DataSource, Repository } from 'typeorm';
import { SimulationEntity } from '../entities/simulation.entity';
import { CreateSimulationDto } from './dto/create-simulation.dto';

@Injectable()
export class SimulationsService {
  private readonly logger = new Logger(SimulationsService.name);
  private readonly orchestratorUrl =
    process.env['OFFER_ORCHESTRATOR_SERVICE_URL'] ?? 'http://localhost:3006';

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

    void this.triggerOrchestration(saved, correlationId).catch((err) =>
      this.logger.warn(`Orchestration trigger failed: ${String(err)}`),
    );
    return saved;
  }

  private async triggerOrchestration(
    simulation: SimulationEntity,
    correlationId: string,
  ): Promise<void> {
    await axios.post(
      `${this.orchestratorUrl}/api/v1/orchestrations`,
      {
        simulationId: simulation.id,
        bankerId: simulation.bankerId,
        customerId: simulation.customerId,
        productVertical: simulation.productVertical,
        requestedAmount: Number(simulation.requestedAmount),
        desiredTermMonths: simulation.desiredTermMonths,
        vehicle: simulation.vehicle,
        institutionIds: (
          process.env['WALKING_SKELETON_INSTITUTION_IDS'] ?? ''
        )
          .split(',')
          .filter(Boolean),
        adapterUrls: [
          process.env['BANK_ADAPTER_VEHICLE_MOCK_A_URL'] ?? 'http://localhost:3010',
          process.env['BANK_ADAPTER_VEHICLE_MOCK_B_URL'] ?? 'http://localhost:3011',
        ],
      },
      {
        headers: { 'x-correlation-id': correlationId },
        timeout: 10000,
      },
    );
  }

  async findById(id: string): Promise<SimulationEntity | null> {
    return this.simulations.findOne({ where: { id } });
  }
}
