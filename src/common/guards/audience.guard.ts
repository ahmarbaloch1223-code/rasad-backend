import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { AuthPrincipal } from '../decorators/current-user.decorator.js';

@Injectable()
export class AppAudienceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ user?: AuthPrincipal }>();
    if (request.user?.audience !== 'app')
      throw new ForbiddenException('Customer token required');
    return true;
  }
}

@Injectable()
export class AdminAudienceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ user?: AuthPrincipal }>();
    if (request.user?.audience !== 'admin')
      throw new ForbiddenException('Staff token required');
    return true;
  }
}
