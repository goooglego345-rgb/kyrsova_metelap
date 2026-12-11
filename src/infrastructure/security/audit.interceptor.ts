import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap, catchError, throwError } from 'rxjs';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  method: string;
  path: string;
  status: 'SUCCESS' | 'DENIED' | 'ERROR';
  statusCode: number;
  durationMs: number;
  ip: string;
  details?: string;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('SecurityAudit');
  private static readonly logs: AuditLogEntry[] = [];

  static getLogs(): AuditLogEntry[] {
    return [...this.logs];
  }

  static clearLogs(): void {
    this.logs.length = 0;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const method = request.method;
    const path = request.originalUrl || request.url;
    const ip = request.ip || request.socket?.remoteAddress || '127.0.0.1';

    return next.handle().pipe(
      tap(() => {
        const actor = request.user?.actor || 'anonymous';
        const role = request.user?.role || 'NONE';
        const entry: AuditLogEntry = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          actor,
          role,
          method,
          path,
          status: 'SUCCESS',
          statusCode: response.statusCode || 200,
          durationMs: Date.now() - start,
          ip,
        };
        AuditInterceptor.logs.push(entry);
        this.logger.log(
          '[AUDIT][SUCCESS] ' + role + ' (' + actor + ') -> ' + method + ' ' + path + ' (' + entry.durationMs + 'ms)'
        );
      }),
      catchError((err) => {
        const actor = request.user?.actor || 'anonymous';
        const role = request.user?.role || 'NONE';
        const statusCode = err?.status || 500;
        const status =
          statusCode === 401 || statusCode === 403 ? 'DENIED' : 'ERROR';
        const entry: AuditLogEntry = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          actor,
          role,
          method,
          path,
          status,
          statusCode,
          durationMs: Date.now() - start,
          ip,
          details: err?.message,
        };
        AuditInterceptor.logs.push(entry);
        this.logger.warn(
          '[AUDIT][' + status + '] ' + role + ' (' + actor + ') -> ' + method + ' ' + path + ' [' + statusCode + ']: ' + err?.message
        );
        return throwError(() => err);
      }),
    );
  }
}
