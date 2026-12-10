import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { ProfilingService } from '../../../application/services/profiling.service.js';
import {
  StartProfilingDto,
  ProfilingSessionFilterDto,
  ProfilingSessionResponseDto,
  CompleteProfilingDto,
  FailProfilingDto,
  CancelProfilingDto,
} from '../../../application/dto/profiling.dto.js';

@ApiTags('Profiling')
@Controller('profiling')
export class ProfilingController {
  constructor(private readonly profilingService: ProfilingService) {}

  @Post('start')
  @ApiOperation({ summary: 'Start a profiling session' })
  @ApiResponse({ status: 201, type: ProfilingSessionResponseDto })
  async start(@Body() dto: StartProfilingDto) {
    const { session } = await this.profilingService.startProfiling(dto);
    return this.toResponse(session);
  }

  @Get('run/:runId')
  @ApiOperation({ summary: 'Get profiling sessions for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [ProfilingSessionResponseDto] })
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
  @ApiOperation({ summary: 'Get running profiling sessions for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [ProfilingSessionResponseDto] })
  async getRunning(@Param('runId') runId: string) {
    const sessions = await this.profilingService.getRunningSessions(runId);
    return sessions.map((s: any) => this.toResponse(s));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a profiling session by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
  async getOne(@Param('id') id: string) {
    const session = await this.profilingService.getSession(id);
    if (!session) {
      throw new Error('Profiling session not found');
    }
    return this.toResponse(session);
  }

  @Put(':id/complete')
  @ApiOperation({ summary: 'Complete a profiling session with artifacts' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
  async complete(@Param('id') id: string, @Body() dto: CompleteProfilingDto) {
    const { session } = await this.profilingService.completeProfiling({
      sessionId: id,
      artifacts: dto.artifacts,
    });
    return this.toResponse(session);
  }

  @Put(':id/fail')
  @ApiOperation({ summary: 'Mark a profiling session as failed' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
  async fail(@Param('id') id: string, @Body() dto: FailProfilingDto) {
    const { session } = await this.profilingService.failProfiling(
      id,
      dto.error,
    );
    return this.toResponse(session);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel a profiling session' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ProfilingSessionResponseDto })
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
