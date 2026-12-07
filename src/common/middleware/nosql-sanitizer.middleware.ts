import {
  BadRequestException,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

function containsUnsafeKey(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(containsUnsafeKey);
  return Object.entries(value).some(
    ([key, nested]) =>
      key.startsWith('$') || key.includes('.') || containsUnsafeKey(nested),
  );
}

@Injectable()
export class NoSqlSanitizerMiddleware implements NestMiddleware {
  use(request: Request, _response: Response, next: NextFunction): void {
    if (
      containsUnsafeKey(request.body) ||
      containsUnsafeKey(request.query) ||
      containsUnsafeKey(request.params)
    ) {
      throw new BadRequestException('Unsafe MongoDB operator in request');
    }
    next();
  }
}
