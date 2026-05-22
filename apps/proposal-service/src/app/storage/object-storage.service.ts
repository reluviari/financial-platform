import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { createHash } from 'node:crypto';

@Injectable()
export class ObjectStorageService {
  private readonly logger = new Logger(ObjectStorageService.name);
  private readonly endpoint =
    process.env['MINIO_ENDPOINT'] ?? 'http://localhost:9000';
  private readonly bucket = process.env['MINIO_BUCKET'] ?? 'proposals';
  private readonly accessKey = process.env['MINIO_ACCESS_KEY'] ?? 'platform';
  private readonly secretKey = process.env['MINIO_SECRET_KEY'] ?? 'platform123';

  async putObject(
    key: string,
    body: Buffer,
    mimeType: string,
  ): Promise<{ storageKey: string; contentHash: string }> {
    const url = `${this.endpoint}/${this.bucket}/${key}`;
    const hash = createHash('sha256').update(body).digest('hex');
    await axios.put(url, body, {
      headers: { 'Content-Type': mimeType },
      auth: { username: this.accessKey, password: this.secretKey },
      maxBodyLength: Infinity,
      validateStatus: () => true,
    });
    this.logger.debug(`Stored object ${key}`);
    return { storageKey: `${this.bucket}/${key}`, contentHash: hash };
  }
}
