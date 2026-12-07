import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import jwt from 'jsonwebtoken';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import type { AuthPrincipal } from '../decorators/current-user.decorator.js';

interface JwtPayload {
  sub: string;
  aud: 'app' | 'admin';
  sessionId: string;
  roleIds?: string[];
  permissions?: string[];
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      user?: AuthPrincipal;
    }>();
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer '))
      throw new UnauthorizedException('Missing access token');

    try {
      const payload = jwt.verify(
        authorization.slice(7),
        this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      ) as JwtPayload;
      request.user = {
        sub: payload.sub,
        audience: payload.aud,
        sessionId: payload.sessionId,
        roleIds: payload.roleIds,
        permissions: payload.permissions,
      };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
