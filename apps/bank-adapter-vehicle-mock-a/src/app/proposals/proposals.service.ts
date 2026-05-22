import { Injectable, Logger } from '@nestjs/common';
import { SubmitProposalV1 } from '@platform/command-schemas';
import axios from 'axios';

@Injectable()
export class ProposalsService {
  private readonly logger = new Logger(ProposalsService.name);
  private readonly upstream =
    process.env['UPSTREAM_URL'] ?? 'http://localhost:9101';

  async submitProposal(raw: unknown): Promise<void> {
    const cmd = SubmitProposalV1.parse(raw);
    const { data, status } = await axios.post(
      `${this.upstream}/api/v1/vehicle/proposals/submit`,
      {
        proposalId: cmd.payload.proposalId,
        offerId: cmd.payload.offerId,
        simulationId: cmd.payload.simulationId,
      },
      { timeout: 10000, validateStatus: () => true },
    );
    this.logger.log(
      `SubmitProposal ${cmd.payload.proposalId} -> upstream ${status}`,
    );
    if (status >= 400) {
      this.logger.warn(`Partner submit failed: ${JSON.stringify(data)}`);
    }
  }
}
