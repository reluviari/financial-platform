import { Body, Controller, Get, Headers, Param, Post, Query } from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductsService } from './products.service';

@Controller('api/v1/products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  private correlationId(headers: Record<string, string | string[] | undefined>): string {
    const raw = headers[CORRELATION_HEADER];
    if (typeof raw === 'string' && raw.length > 0) return raw;
    if (Array.isArray(raw) && raw[0]) return raw[0];
    return randomUUID();
  }

  @Post()
  async create(
    @Body() dto: CreateProductDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const product = await this.products.create(dto, this.correlationId(headers));
    return this.products.toResponse(product);
  }

  @Get('available')
  async available(@Query('bankerId') bankerId: string) {
    return this.products.availableForBanker(bankerId);
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.products.toResponse(await this.products.findById(id));
  }
}
