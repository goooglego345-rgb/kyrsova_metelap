import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuditInterceptor, AuditLogEntry } from './audit.interceptor.js';
import { Roles, UserRole } from './roles.decorator.js';
import { RolesGuard } from './roles.guard.js';

@ApiTags('Security Audit')
@ApiHeader({
  name: 'x-api-key',
  description: 'API ???? ??????? (admin-secret-key-2026)',
  required: true,
})
@Controller('security/audit')
@UseGuards(RolesGuard)
export class AuditController {
  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '???????? ?????? ?????? ??? ???????????? (?????? ADMIN)' })
  getAuditLogs(): { total: number; logs: AuditLogEntry[] } {
    const logs = AuditInterceptor.getLogs();
    return {
      total: logs.length,
      logs,
    };
  }
}
