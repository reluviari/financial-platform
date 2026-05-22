import { All, Body, Controller, Headers, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ProxyService } from './proxy.service';

@Controller()
export class ProxyController {
  constructor(private readonly proxy: ProxyService) {}

  @All('api/v1/*')
  async handleApi(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: unknown,
    @Query() query: Record<string, string>,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ): Promise<void> {
    const path = req.path;
    const result = await this.proxy.forward(
      req.method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
      path,
      headers,
      ['GET', 'HEAD'].includes(req.method) ? undefined : body,
      query,
    );
    res.status(result.status).json(result.data);
  }
}
