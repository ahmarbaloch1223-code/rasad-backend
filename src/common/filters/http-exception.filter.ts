import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

interface HttpExceptionBody {
  message?: string | string[];
  code?: string;
  details?: unknown;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'An unexpected error occurred';
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else {
        const parsed = body as HttpExceptionBody;
        message = Array.isArray(parsed.message)
          ? parsed.message.join(', ')
          : (parsed.message ?? exception.message);
        code = parsed.code ?? 'HTTP_ERROR';
        details = parsed.details;
      }
    }

    response.status(status).json({
      success: false,
      error: { code, message, ...(details === undefined ? {} : { details }) },
    });
  }
}
