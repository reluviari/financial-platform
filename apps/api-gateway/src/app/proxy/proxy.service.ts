import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { CORRELATION_HEADER } from '@platform/correlation';
import type { AxiosRequestConfig, Method } from 'axios';
import { firstValueFrom } from 'rxjs';

export interface ProxyRoute {
  prefix: string;
  targetBaseUrl: string;
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);

  private readonly routes: ProxyRoute[] = [
    {
      prefix: '/api/v1/bankers',
      targetBaseUrl: process.env['BANKER_SERVICE_URL'] ?? 'http://localhost:3002',
    },
    {
      prefix: '/api/v1/institutions',
      targetBaseUrl: process.env['INSTITUTION_SERVICE_URL'] ?? 'http://localhost:3008',
    },
    {
      prefix: '/api/v1/products',
      targetBaseUrl: process.env['CATALOG_SERVICE_URL'] ?? 'http://localhost:3003',
    },
    {
      prefix: '/api/v1/customers',
      targetBaseUrl: process.env['CUSTOMER_SERVICE_URL'] ?? 'http://localhost:3004',
    },
    {
      prefix: '/api/v1/simulations',
      targetBaseUrl: process.env['CREDIT_SIMULATION_SERVICE_URL'] ?? 'http://localhost:3005',
    },
    {
      prefix: '/api/v1/rankings',
      targetBaseUrl: process.env['OFFER_RANKING_SERVICE_URL'] ?? 'http://localhost:3007',
    },
    {
      prefix: '/api/v1/auth',
      targetBaseUrl: process.env['IDENTITY_SERVICE_URL'] ?? 'http://localhost:3001',
    },
    {
      prefix: '/api/v1/proposals',
      targetBaseUrl: process.env['PROPOSAL_SERVICE_URL'] ?? 'http://localhost:3012',
    },
    {
      prefix: '/api/v1/contracts',
      targetBaseUrl: process.env['CONTRACT_SERVICE_URL'] ?? 'http://localhost:3013',
    },
  ];

  constructor(private readonly http: HttpService) {}

  resolveTarget(path: string): { base: string; downstreamPath: string } | null {
    const route = this.routes.find((r) => path.startsWith(r.prefix));
    if (!route) return null;
    return { base: route.targetBaseUrl, downstreamPath: path };
  }

  async forward(
    method: Method,
    path: string,
    headers: Record<string, string | string[] | undefined>,
    body?: unknown,
    query?: Record<string, string>,
  ): Promise<{ status: number; data: unknown }> {
    const resolved = this.resolveTarget(path);
    if (!resolved) {
      return { status: 404, data: { message: 'Route not found on gateway' } };
    }
    const url = `${resolved.base}${resolved.downstreamPath}`;
    const correlationId =
      typeof headers[CORRELATION_HEADER] === 'string'
        ? headers[CORRELATION_HEADER]
        : Array.isArray(headers[CORRELATION_HEADER])
          ? headers[CORRELATION_HEADER][0]
          : undefined;

    const config: AxiosRequestConfig = {
      method,
      url,
      params: query,
      data: body,
      headers: {
        ...(correlationId ? { [CORRELATION_HEADER]: correlationId } : {}),
        'content-type': 'application/json',
      },
      validateStatus: () => true,
      timeout: 30000,
    };

    this.logger.debug(`Proxy ${method} ${url}`);
    try {
      const response = await firstValueFrom(this.http.request(config));
      return { status: response.status, data: response.data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Proxy ${method} ${url} failed: ${errorMessage}`);
      return {
        status: 503,
        data: {
          message: 'Downstream service unavailable',
          target: resolved.base,
          path,
          detail: errorMessage,
          hint: 'Run: npm run compose:up',
        },
      };
    }
  }
}
