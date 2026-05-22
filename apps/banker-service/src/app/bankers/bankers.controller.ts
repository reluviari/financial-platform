import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import type { ProductVertical } from '@platform/domain-types';
import { randomUUID } from 'node:crypto';
import { CreateBankerDto } from './dto/create-banker.dto';
import { UpdateBankerStatusDto } from './dto/update-banker-status.dto';
import { BankersService } from './bankers.service';

@Controller('api/v1/bankers')
export class BankersController {
  constructor(private readonly bankers: BankersService) {}

  private correlationId(headers: Record<string, string | string[] | undefined>): string {
    const raw = headers[CORRELATION_HEADER];
    if (typeof raw === 'string' && raw.length > 0) return raw;
    if (Array.isArray(raw) && raw[0]) return raw[0];
    return randomUUID();
  }

  @Post()
  async create(
    @Body() dto: CreateBankerDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const banker = await this.bankers.create(dto, this.correlationId(headers));
    return this.bankers.toResponse(banker);
  }

  @Get('lookup/by-email')
  async lookupByEmail(@Query('email') email: string) {
    return this.bankers.toResponse(await this.bankers.findByEmail(email));
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.bankers.toResponse(await this.bankers.findById(id));
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBankerStatusDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const banker = await this.bankers.updateStatus(id, dto, this.correlationId(headers));
    return this.bankers.toResponse(banker);
  }

  @Get(':id/eligibility')
  async eligibility(
    @Param('id') id: string,
    @Query('vertical') vertical: ProductVertical,
  ) {
    return this.bankers.checkEligibility(id, vertical);
  }
}
