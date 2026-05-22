import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { KnownScopes, type BankerJwtClaims } from '@platform/auth';
import type { Request } from 'express';
import * as jwt from 'jsonwebtoken';

const PUBLIC_PATHS = new Set(['/api/v1/auth/login', '/healthz', '/metrics']);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly secret = process.env['JWT_SECRET'] ?? 'change-me-local-only';
  private readonly issuer = process.env['JWT_ISSUER'] ?? 'local-identity-service';
  private readonly audience = process.env['JWT_AUDIENCE'] ?? 'financial-platform';

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (PUBLIC_PATHS.has(req.path)) {
      return true;
    }
    if (!req.path.startsWith('/api/v1/')) {
      return true;
    }
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer token');
    }
    const token = header.slice(7);
    try {
      const decoded = jwt.verify(token, this.secret, {
        issuer: this.issuer,
        audience: this.audience,
      }) as BankerJwtClaims;
      if (!decoded.bankerId || !decoded.tenant) {
        throw new UnauthorizedException('Invalid token claims');
      }
      (req as Request & { user: BankerJwtClaims }).user = decoded;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}

export function requireGatewayScope(req: Request, scope: string): void {
  const user = (req as Request & { user?: BankerJwtClaims }).user;
  if (!user?.scopes?.includes(scope)) {
    throw new UnauthorizedException(`Missing scope: ${scope}`);
  }
}

export { KnownScopes };
