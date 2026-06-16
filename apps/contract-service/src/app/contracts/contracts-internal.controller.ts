import { Body, Controller, Headers, Param, Post } from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { ContractsService } from './contracts.service';
import { SignatureCompletedDto } from './dto/signature-completed.dto';

@Controller('api/v1/internal/contracts')
export class ContractsInternalController {
  constructor(private readonly contracts: ContractsService) {}

  private correlationId(headers: Record<string, string | string[] | undefined>): string {
    const raw = headers[CORRELATION_HEADER];
    if (typeof raw === 'string' && raw.length > 0) return raw;
    if (Array.isArray(raw) && raw[0]) return raw[0];
    return randomUUID();
  }

  @Post(':id/signature-completed')
  async signatureCompleted(
    @Param('id') id: string,
    @Body() dto: SignatureCompletedDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const contract = await this.contracts.completeSignature(
      id,
      dto,
      this.correlationId(headers),
    );
    return this.contracts.toResponse(contract);
  }
}
