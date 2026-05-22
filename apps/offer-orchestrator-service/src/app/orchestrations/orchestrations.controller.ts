import { Body, Controller, Headers, Post } from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { OrchestrationsService, type OrchestrateInput } from './orchestrations.service';

@Controller('api/v1/orchestrations')
export class OrchestrationsController {
  constructor(private readonly orchestrations: OrchestrationsService) {}

  @Post()
  async orchestrate(
    @Body() body: OrchestrateInput,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const raw = headers[CORRELATION_HEADER];
    const correlationId =
      typeof raw === 'string' ? raw : Array.isArray(raw) && raw[0] ? raw[0] : randomUUID();
    return this.orchestrations.orchestrate(body, correlationId);
  }
}
