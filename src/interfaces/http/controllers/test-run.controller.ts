import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { TestRunService } from '../../../application/services/test-run.service.js';
import {
  StartTestRunDto,
  CompleteTestRunDto,
  TestRunFilterDto,
  TestRunResponseDto,
} from '../../../application/dto/test-run.dto.js';
import { Roles, UserRole } from '../../../infrastructure/security/roles.decorator.js';
import { RolesGuard } from '../../../infrastructure/security/roles.guard.js';

@ApiTags('Test Runs')
@ApiSecurity('x-api-key')
@UseGuards(RolesGuard)
@Controller('test-runs')
export class TestRunController {
  constructor(private readonly testRunService: TestRunService) {}

  @Post('start')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Start a new test run' })
  @ApiResponse({ status: 201, type: TestRunResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid input or scenario not ready' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async start(@Body() dto: StartTestRunDto) {
    const { run } = await this.testRunService.startTestRun(dto);
    return this.toResponse(run);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List all test runs with optional filtering' })
  @ApiResponse({ status: 200, type: [TestRunResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async findAll(@Query() filter: TestRunFilterDto) {
    const runs = await this.testRunService.listTestRuns(filter);
    return runs.map((r: any) => this.toResponse(r));
  }

  @Get('running')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get all currently running test runs' })
  @ApiResponse({ status: 200, type: [TestRunResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getRunning() {
    const runs = await this.testRunService.getRunningRuns();
    return runs.map((r: any) => this.toResponse(r));
  }

  @Get('scenario/:scenarioId')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get test runs for a specific scenario' })
  @ApiParam({ name: 'scenarioId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [TestRunResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async findByScenario(
    @Param('scenarioId') scenarioId: string,
    @Query() filter: TestRunFilterDto,
  ) {
    const runs = await this.testRunService.getTestRunsByScenario(
      scenarioId,
      filter,
    );
    return runs.map((r: any) => this.toResponse(r));
  }

  @Get('scenario/:scenarioId/latest')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get the latest test run for a scenario' })
  @ApiParam({ name: 'scenarioId', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'No runs found' })
  async getLatest(@Param('scenarioId') scenarioId: string) {
    const run = await this.testRunService.getLatestRun(scenarioId);
    if (!run) {
      throw new Error('No runs found for this scenario');
    }
    return this.toResponse(run);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get a test run by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Test run not found' })
  async findOne(@Param('id') id: string) {
    const run = await this.testRunService.getTestRun(id);
    if (!run) {
      throw new Error('Test run not found');
    }
    return this.toResponse(run);
  }

  @Put(':id/complete')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Complete a test run with results' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Test run not found' })
  async complete(@Param('id') id: string, @Body() dto: CompleteTestRunDto) {
    const { run } = await this.testRunService.completeTestRun({
      runId: id,
      summary: dto.summary,
    });
    return this.toResponse(run);
  }

  @Put(':id/fail')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Mark a test run as failed' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async fail(@Param('id') id: string, @Body() body: { error?: string }) {
    const error = body.error ? new Error(body.error) : undefined;
    const { run } = await this.testRunService.failTestRun(id, error);
    return this.toResponse(run);
  }

  @Put(':id/cancel')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Cancel a test run' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async cancel(@Param('id') id: string) {
    const { run } = await this.testRunService.cancelTestRun(id);
    return this.toResponse(run);
  }

  private toResponse(run: any): TestRunResponseDto {
    return {
      id: run.id,
      scenarioId: run.scenarioId,
      status: run.status,
      configSnapshot: run.configSnapshot,
      startedAt: run.startedAt,
      completedAt: run.completedAt,
      createdAt: run.createdAt,
      updatedAt: run.updatedAt,
      summary: run.summary,
      durationMs: run.getDurationMs?.(),
    };
  }
}
