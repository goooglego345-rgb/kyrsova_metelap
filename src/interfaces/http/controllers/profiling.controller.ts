import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { ProfilingService } from '../../../application/services/profiling.service.js';
import {
  StartProfilingDto,
  ProfilingSessionFilterDto,
  ProfilingSessionResponseDto,
  CompleteProfilingDto,
  FailProfilingDto,
  CancelProfilingDto,
} from '../../../application/dto/profiling.dto.js';
import { Roles, UserRole } from '../../../infrastructure/security/roles.decorator.js';
import { RolesGuard } from '../../../infrastructure/security/roles.guard.js';

@ApiTags('Profiling')
@ApiSecurity('x-api-key')
@UseGuards(RolesGuard)
@Controller('profiling')
export class ProfilingController {
  constructor(private readonly profilingService: ProfilingService) {}

  @Post('start')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Start a profiling session' })
  @ApiResponse({ status: 201, type: ProfilingSessionResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async start(@Body() dto: StartProfilingDto) {
    const { session } = await this.profilingService.startProfiling(dto);
    return this.toResponse(session);
  }

  @Get('run/:runId')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get profiling sessions for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [ProfilingSessionResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getByRun(
    @Param('runId') runId: string,
    @Query() filter: ProfilingSessionFilterDto,
  ) {
    const sessions = await this.profilingService.getSessionsByRun(
      runId,
      filter,
    );
    return sessions.map((s: any) => this.toResponse(s));
  }

  @Get('run/:runId/running')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get running profiling sessions for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [ProfilingSessionResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getRunning(@Param('runId') runId: string) {
    const sessions = await this.profilingService.getRunningSessions(runId);
    return sessions.map((s: any) => this.toResponse(s));
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get a profiling session by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Profiling session not found' })
  async getOne(@Param('id') id: string) {
    const session = await this.profilingService.getSession(id);
    if (!session) {
      throw new Error('Profiling session not found');
    }
    return this.toResponse(session);
  }

  @Put(':id/complete')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Complete a profiling session with artifacts' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async complete(@Param('id') id: string, @Body() dto: CompleteProfilingDto) {
    const { session } = await this.profilingService.completeProfiling({
      sessionId: id,
      artifacts: dto.artifacts,
    });
    return this.toResponse(session);
  }

  @Put(':id/fail')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Mark a profiling session as failed' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async fail(@Param('id') id: string, @Body() dto: FailProfilingDto) {
    const { session } = await this.profilingService.failProfiling(
      id,
      dto.error,
    );
    return this.toResponse(session);
  }

  @Put(':id/cancel')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Cancel a profiling session' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async cancel(@Param('id') id: string) {
    const { session } = await this.profilingService.cancelProfiling(id);
    return this.toResponse(session);
  }

  private toResponse(s: any): ProfilingSessionResponseDto {
    return {
      id: s.id,
      runId: s.runId,
      type: s.type,
      tool: s.tool,
      startedAt: s.startedAt,
      endedAt: s.endedAt,
      status: s.status,
      artifacts: s.artifacts,
      config: s.config,
      error: s.error,
      durationMs: s.getDurationMs?.(),
    };
  }
}
