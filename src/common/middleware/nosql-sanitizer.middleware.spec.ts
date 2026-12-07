import { describe, expect, it } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { NoSqlSanitizerMiddleware } from './nosql-sanitizer.middleware.js';

describe('NoSqlSanitizerMiddleware', () => {
  it('rejects MongoDB operator keys', () => {
    const middleware = new NoSqlSanitizerMiddleware();
    expect(() =>
      middleware.use(
        { body: { password: { $ne: null } }, query: {}, params: {} } as never,
        {} as never,
        () => undefined,
      ),
    ).toThrow(BadRequestException);
  });

  it('allows ordinary data', () => {
    const middleware = new NoSqlSanitizerMiddleware();
    let continued = false;
    middleware.use(
      { body: { email: 'admin@rasad.pk' }, query: {}, params: {} } as never,
      {} as never,
      () => {
        continued = true;
      },
    );
    expect(continued).toBe(true);
  });
});
