import {
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { ContractsService } from './contracts.service';

@Controller('api/v1/contracts')
export class ContractsController {
  constructor(private readonly contracts: ContractsService) {}

  private correlationId(headers: Record<string, string | string[] | undefined>): string {
    const raw = headers[CORRELATION_HEADER];
    if (typeof raw === 'string' && raw.length > 0) return raw;
    if (Array.isArray(raw) && raw[0]) return raw[0];
    return randomUUID();
  }

  @Get('by-proposal/:proposalId')
  async getByProposal(
    @Param('proposalId') proposalId: string,
    @Query('bankerId') bankerId: string,
  ) {
    return this.contracts.toResponse(
      await this.contracts.findByProposalId(proposalId, bankerId),
    );
  }

  @Get(':id')
  async getOne(@Param('id') id: string, @Query('bankerId') bankerId: string) {
    return this.contracts.toResponse(await this.contracts.findById(id, bankerId));
  }

  @Post(':id/request-signature')
  async requestSignature(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const contract = await this.contracts.requestSignature(id, this.correlationId(headers));
    return this.contracts.toResponse(contract);
  }
}
