import { Injectable, Logger } from '@nestjs/common';
import { RequestSignatureV1 } from '@platform/command-schemas';
import axios from 'axios';

@Injectable()
export class SignatureService {
  private readonly logger = new Logger(SignatureService.name);
  private readonly upstream =
    process.env['UPSTREAM_URL'] ?? 'http://localhost:9103';

  async requestSignature(raw: unknown): Promise<void> {
    const cmd = RequestSignatureV1.parse(raw);
    const { data, status } = await axios.post(
      `${this.upstream}/api/v1/signature/request`,
      {
        contractId: cmd.payload.contractId,
        proposalId: cmd.payload.proposalId,
      },
      { timeout: 10000, validateStatus: () => true },
    );
    this.logger.log(
      `RequestSignature ${cmd.payload.contractId} -> upstream ${status}`,
    );
    if (status >= 400) {
      this.logger.warn(`Signature provider failed: ${JSON.stringify(data)}`);
      return;
    }
    const partnerReference =
      typeof data === 'object' &&
      data !== null &&
      'partnerReference' in data &&
      typeof (data as { partnerReference: unknown }).partnerReference === 'string'
        ? (data as { partnerReference: string }).partnerReference
        : `mock-${cmd.payload.contractId.slice(0, 8)}`;

    await axios.post(
      cmd.payload.callbackUrl,
      {
        partnerReference,
        status: 'SIGNED',
      },
      {
        timeout: 10000,
        validateStatus: () => true,
        headers: { 'content-type': 'application/json' },
      },
    );
    this.logger.log(`Callback sent for contract ${cmd.payload.contractId}`);
  }
}
