import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, beforeEach } from 'vitest';
import { RolesGuard } from './roles.guard.js';
import { UserRole } from './roles.decorator.js';

describe('Security & RBAC Verification (Variant 25)', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  const createMockContext = (
    headers: Record<string, string>,
    roles?: UserRole[],
  ): ExecutionContext => {
    reflector = {
      getAllAndOverride: () => roles,
    } as unknown as Reflector;
    guard = new RolesGuard(reflector);
    const request = { headers, user: undefined };
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it('1. ?????? ?????????????????? ????? ??? x-api-key (401 Unauthorized)', () => {
    const ctx = createMockContext({}, [UserRole.ADMIN]);
    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('2. ?????? ????? ? ??????????? API-?????? (401 Unauthorized)', () => {
    const ctx = createMockContext({ 'x-api-key': 'fake-key' }, [UserRole.ADMIN]);
    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('3. ?????? ?????????????/??????????? ?????????? ????????? (VIEWER -> ADMIN)', () => {
    const ctx = createMockContext(
      { 'x-api-key': 'viewer-secret-key-2026' },
      [UserRole.ADMIN],
    );
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('4. ?????? ?????? ??????? ???? ????? ????????? x-user-role (Privilege Escalation)', () => {
    const ctx = createMockContext(
      {
        'x-api-key': 'viewer-secret-key-2026',
        'x-user-role': UserRole.ADMIN,
      },
      [UserRole.VIEWER],
    );
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('5. ???????? QA_ENGINEER ?????? ??????, ??? ?????? ????? ???????? (ADMIN only)', () => {
    const qaRunCtx = createMockContext(
      { 'x-api-key': 'qa-secret-key-2026' },
      [UserRole.ADMIN, UserRole.QA_ENGINEER],
    );
    expect(guard.canActivate(qaRunCtx)).toBe(true);
    const qaBaselineCtx = createMockContext(
      { 'x-api-key': 'qa-secret-key-2026' },
      [UserRole.ADMIN],
    );
    expect(() => guard.canActivate(qaBaselineCtx)).toThrow(ForbiddenException);
  });

  it('6. ????? ?????? ???????????????? ?????? ??? ???? ADMIN', () => {
    const adminCtx = createMockContext(
      { 'x-api-key': 'admin-secret-key-2026' },
      [UserRole.ADMIN],
    );
    expect(guard.canActivate(adminCtx)).toBe(true);
  });
});
