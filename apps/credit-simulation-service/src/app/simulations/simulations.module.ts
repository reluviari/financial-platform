import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutboxModule } from '@platform/outbox';
import { SimulationEntity } from '../entities/simulation.entity';
import { SimulationsController } from './simulations.controller';
import { SimulationsService } from './simulations.service';

@Module({
  imports: [TypeOrmModule.forFeature([SimulationEntity]), OutboxModule.register()],
  controllers: [SimulationsController],
  providers: [SimulationsService],
})
export class SimulationsModule {}
