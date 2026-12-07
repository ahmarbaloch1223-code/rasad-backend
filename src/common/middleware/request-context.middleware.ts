import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const requestId = request.headers['x-request-id'];
    const resolved =
      typeof requestId === 'string' && requestId.length > 0
        ? requestId
        : randomUUID();
    request.headers['x-request-id'] = resolved;
    response.setHeader('x-request-id', resolved);
    next();
  }
}
