import { describe, expect, it } from 'vitest';
import { ForbiddenException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { RbacGuard } from './rbac.guard.js';

function createContext(permissions: string[]): ExecutionContext {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({
      getRequest: () => ({ user: { permissions } }),
    }),
  } as unknown as ExecutionContext;
}

describe('RbacGuard', () => {
  const reflector = {
    getAllAndOverride: () => ['customers.manage'],
  } as unknown as Reflector;

  it('allows a wildcard permission', () => {
    const guard = new RbacGuard(reflector);
    expect(guard.canActivate(createContext(['*']))).toBe(true);
  });

  it('rejects users without the required permission', () => {
    const guard = new RbacGuard(reflector);
    expect(() => guard.canActivate(createContext(['orders.manage']))).toThrow(
      ForbiddenException,
    );
  });
});
