import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const res = exception.getResponse();

      let message = exception.message;
      if (typeof res === 'object' && res !== null && 'message' in res) {
        const msg = (res as { message: string | string[] }).message;
        message = Array.isArray(msg) ? msg[0] : msg;
      }

      return response.status(status).json({
        error: status === HttpStatus.NOT_FOUND && message.startsWith('Cannot ')
          ? 'Rota não encontrada'
          : message,
      });
    }

    const message =
      exception instanceof Error ? exception.message : 'Erro interno do servidor';

    return response.status(HttpStatus.BAD_REQUEST).json({
      error: message,
    });
  }
}

