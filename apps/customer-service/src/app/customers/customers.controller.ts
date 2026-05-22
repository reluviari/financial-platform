import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomersService } from './customers.service';

@Controller('api/v1/customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  private correlationId(headers: Record<string, string | string[] | undefined>): string {
    const raw = headers[CORRELATION_HEADER];
    if (typeof raw === 'string' && raw.length > 0) return raw;
    if (Array.isArray(raw) && raw[0]) return raw[0];
    return randomUUID();
  }

  @Post()
  async create(
    @Body() dto: CreateCustomerDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const customer = await this.customers.create(dto, this.correlationId(headers));
    return this.customers.toResponse(customer);
  }

  @Get(':id')
  async getOne(
    @Param('id') id: string,
    @Query('bankerId') bankerId: string,
    @Headers('x-banker-id') headerBankerId?: string,
  ) {
    const tenantBankerId = bankerId ?? headerBankerId;
    if (!tenantBankerId) {
      throw new ForbiddenException('bankerId query or x-banker-id header required');
    }
    const customer = await this.customers.findForBanker(tenantBankerId, id);
    return this.customers.toResponse(customer);
  }

  @Get()
  async lookup(
    @Query('bankerId') bankerId: string,
    @Query('document') document: string,
  ) {
    const customer = await this.customers.findByDocument(bankerId, document);
    if (!customer) return null;
    return this.customers.toResponse(customer);
  }
}
