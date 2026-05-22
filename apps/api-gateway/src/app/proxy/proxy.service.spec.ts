import { HttpService } from '@nestjs/axios';
import { Test } from '@nestjs/testing';
import { of } from 'rxjs';
import { ProxyService } from './proxy.service';

describe('ProxyService', () => {
  let service: ProxyService;

  beforeEach(async () => {
    const http = {
      request: jest.fn().mockReturnValue(of({ status: 200, data: { ok: true } })),
    };
    const module = await Test.createTestingModule({
      providers: [ProxyService, { provide: HttpService, useValue: http }],
    }).compile();
    service = module.get(ProxyService);
  });

  it('resolves banker route', () => {
    const r = service.resolveTarget('/api/v1/bankers/abc');
    expect(r?.downstreamPath).toBe('/api/v1/bankers/abc');
    expect(r?.base).toContain('3002');
  });

  it('returns 404 for unknown prefix', async () => {
    const result = await service.forward('GET', '/api/v1/unknown', {});
    expect(result.status).toBe(404);
  });
});
