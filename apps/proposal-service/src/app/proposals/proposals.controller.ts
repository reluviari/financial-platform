import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import { randomUUID } from 'node:crypto';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { ProposalsService } from './proposals.service';

@Controller('api/v1/proposals')
export class ProposalsController {
  constructor(private readonly proposals: ProposalsService) {}

  private correlationId(headers: Record<string, string | string[] | undefined>): string {
    const raw = headers[CORRELATION_HEADER];
    if (typeof raw === 'string' && raw.length > 0) return raw;
    if (Array.isArray(raw) && raw[0]) return raw[0];
    return randomUUID();
  }

  @Post()
  async create(
    @Body() dto: CreateProposalDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const proposal = await this.proposals.create(dto, this.correlationId(headers));
    return this.proposals.toResponse(proposal);
  }

  @Get(':id')
  async getOne(
    @Param('id') id: string,
    @Query('bankerId') bankerId: string,
  ) {
    return this.proposals.toResponse(await this.proposals.findById(id, bankerId));
  }

  @Post(':id/documents')
  async uploadDocument(
    @Param('id') id: string,
    @Query('bankerId') bankerId: string,
    @Body() dto: UploadDocumentDto,
  ) {
    const doc = await this.proposals.uploadDocument(id, bankerId, dto);
    return {
      id: doc.id,
      documentType: doc.documentType,
      fileName: doc.fileName,
    };
  }

  @Post(':id/submit')
  async submit(
    @Param('id') id: string,
    @Query('bankerId') bankerId: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ) {
    const proposal = await this.proposals.submit(
      id,
      bankerId,
      this.correlationId(headers),
    );
    return this.proposals.toResponse(proposal);
  }
}
