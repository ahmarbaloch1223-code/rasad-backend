import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthPrincipal {
  sub: string;
  audience: 'app' | 'admin';
  sessionId: string;
  roleIds?: string[];
  permissions?: string[];
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context
      .switchToHttp()
      .getRequest<{ user?: AuthPrincipal }>();
    return request.user;
  },
);
