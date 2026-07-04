import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const startedAt = Date.now();

    return next.handle().pipe(
      tap({
        next: () =>
          this.record(
            request,
            http.getResponse<Response>().statusCode,
            startedAt,
          ),
        error: (err: { status?: number }) =>
          this.record(request, err.status ?? 500, startedAt),
      }),
    );
  }

  private record(request: Request, status: number, startedAt: number): void {
    const { method, originalUrl } = request;
    this.logger.log(
      `${method} ${originalUrl} -> ${status} (${Date.now() - startedAt}ms)`,
    );

    void this.prisma.requestLog
      .create({
        data: {
          ip: request.ip ?? null,
          method,
          route: originalUrl,
          status,
          userAgent: request.headers['user-agent'] ?? null,
        },
      })
      .catch((error: unknown) => {
        this.logger.warn(
          `Échec d'écriture du log : ${error instanceof Error ? error.message : String(error)}`,
        );
      });
  }
}
