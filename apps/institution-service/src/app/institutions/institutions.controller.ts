import { Body, Controller, Get, Headers, Param, Post, Query } from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { CreateInstitutionDto } from './dto/create-institution.dto';
import { InstitutionsService } from './institutions.service';

@Controller('api/v1/institutions')
export class InstitutionsController {
  constructor(private readonly institutions: InstitutionsService) {}

  private correlationId(headers: Record<string, string | string[] | undefined>): string {
    const raw = headers[CORRELATION_HEADER];
    if (typeof raw === 'string' && raw.length > 0) return raw;
    if (Array.isArray(raw) && raw[0]) return raw[0];
    return randomUUID();
  }

  @Post()
  async register(
    @Body() dto: CreateInstitutionDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const inst = await this.institutions.register(dto, this.correlationId(headers));
    return this.institutions.toResponse(inst);
  }

  @Get()
  async listActive() {
    const list = await this.institutions.findActive();
    return list.map((i) => this.institutions.toResponse(i));
  }

  @Get('lookup/by-document')
  async lookupByDocument(@Query('document') document: string) {
    return this.institutions.toResponse(await this.institutions.findByDocument(document));
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.institutions.toResponse(await this.institutions.findById(id));
  }
}
