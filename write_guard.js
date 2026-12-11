const fs = require('fs');
const content = import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, UserRole } from './roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly validApiKeys: Record<string, UserRole> = {
    'admin-secret-key-2026': UserRole.ADMIN,
    'qa-secret-key-2026': UserRole.QA_ENGINEER,
    'viewer-secret-key-2026': UserRole.VIEWER,
  };

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'] as string | undefined;
    const headerRole = request.headers['x-user-role'] as UserRole | undefined;

    // 1. Check authentication (presence of valid x-api-key)
    if (!apiKey || !this.validApiKeys[apiKey]) {
      request.user = { role: 'ANONYMOUS', actor: 'unauthenticated' };
      throw new UnauthorizedException(
        'Missing or invalid x-api-key header',
      );
    }

    const assignedRole = this.validApiKeys[apiKey];

    // 2. Protect against role spoofing via x-user-role header (Privilege Escalation)
    if (headerRole && headerRole !== assignedRole) {
      request.user = { role: assignedRole, actor: apiKey };
      throw new ForbiddenException(
        'Role spoofing attempt: key has role ' + assignedRole + ', but ' + headerRole + ' was provided',
      );
    }

    request.user = { role: assignedRole, actor: apiKey };

    // If @Roles decorator is not specified, allow any authenticated user
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 3. Check access rights (RBAC)
    if (!requiredRoles.includes(assignedRole)) {
      throw new ForbiddenException(
        'Insufficient permissions. Required role: [' + requiredRoles.join(', ') + '], your role: ' + assignedRole,
      );
    }

    return true;
  }
};
fs.writeFileSync('C:/Users/Andriy/performance-testing-system/src/infrastructure/security/roles.guard.ts', content);
console.log('Done');
