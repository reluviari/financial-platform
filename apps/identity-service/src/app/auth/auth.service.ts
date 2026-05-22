import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  private readonly secret = process.env['JWT_SECRET'] ?? 'change-me-local-only';
  private readonly issuer = process.env['JWT_ISSUER'] ?? 'local-identity-service';

  login(email: string, password: string): { accessToken: string; bankerId: string } {
    const expectedEmail = process.env['SEED_ADMIN_EMAIL'] ?? 'admin@platform.com';
    const expectedPassword = process.env['SEED_ADMIN_PASSWORD'] ?? 'password123';
    if (email !== expectedEmail || password !== expectedPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const bankerId = process.env['SEED_BANKER_ID'] ?? '00000000-0000-4000-8000-000000000099';
    const token = jwt.sign(
      {
        sub: bankerId,
        bankerId,
        tenant: 'default',
        scopes: ['banker:read', 'simulation:write', 'proposal:create'],
      },
      this.secret,
      { expiresIn: '8h', issuer: this.issuer, audience: 'financial-platform' },
    );
    return { accessToken: token, bankerId };
  }
}
