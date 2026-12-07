import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';
import type { AuthPrincipal } from '../decorators/current-user.decorator.js';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];
    if (requiredPermissions.length === 0) return true;

    const request = context
      .switchToHttp()
      .getRequest<{ user?: AuthPrincipal }>();
    const userPermissions = request.user?.permissions ?? [];
    const allowed = requiredPermissions.every((permission) =>
      userPermissions.includes('*') || userPermissions.includes(permission),
    );
    if (!allowed) throw new ForbiddenException('Insufficient permissions');
    return true;
  }
}
