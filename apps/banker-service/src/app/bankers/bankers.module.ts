import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutboxModule } from '@platform/outbox';
import { BankerEntity } from '../entities/banker.entity';
import { BankersController } from './bankers.controller';
import { BankersService } from './bankers.service';

@Module({
  imports: [TypeOrmModule.forFeature([BankerEntity]), OutboxModule.register()],
  controllers: [BankersController],
  providers: [BankersService],
  exports: [BankersService],
})
export class BankersModule {}
