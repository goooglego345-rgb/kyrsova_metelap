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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TestRunService } from '../../../application/services/test-run.service.js';
import {
  StartTestRunDto,
  CompleteTestRunDto,
  TestRunFilterDto,
  TestRunResponseDto,
} from '../../../application/dto/test-run.dto.js';

@ApiTags('Test Runs')
@Controller('test-runs')
export class TestRunController {
  constructor(private readonly testRunService: TestRunService) {}

  @Post('start')
  @ApiOperation({ summary: 'Start a new test run' })
  @ApiResponse({ status: 201, type: TestRunResponseDto })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or scenario not ready',
  })
  async start(@Body() dto: StartTestRunDto) {
    const { run } = await this.testRunService.startTestRun(dto);
    return this.toResponse(run);
  }

  @Get()
  @ApiOperation({ summary: 'List all test runs with optional filtering' })
  @ApiResponse({ status: 200, type: [TestRunResponseDto] })
  async findAll(@Query() filter: TestRunFilterDto) {
    const runs = await this.testRunService.listTestRuns(filter);
    return runs.map((r: any) => this.toResponse(r));
  }

  @Get('running')
  @ApiOperation({ summary: 'Get all currently running test runs' })
  @ApiResponse({ status: 200, type: [TestRunResponseDto] })
  async getRunning() {
    const runs = await this.testRunService.getRunningRuns();
    return runs.map((r: any) => this.toResponse(r));
  }

  @Get('scenario/:scenarioId')
  @ApiOperation({ summary: 'Get test runs for a specific scenario' })
  @ApiParam({ name: 'scenarioId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [TestRunResponseDto] })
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
  @ApiOperation({ summary: 'Get the latest test run for a scenario' })
  @ApiParam({ name: 'scenarioId', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 404, description: 'No runs found' })
  async getLatest(@Param('scenarioId') scenarioId: string) {
    const run = await this.testRunService.getLatestRun(scenarioId);
    if (!run) {
      throw new Error('No runs found for this scenario');
    }
    return this.toResponse(run);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a test run by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 404, description: 'Test run not found' })
  async findOne(@Param('id') id: string) {
    const run = await this.testRunService.getTestRun(id);
    if (!run) {
      throw new Error('Test run not found');
    }
    return this.toResponse(run);
  }

  @Put(':id/complete')
  @ApiOperation({ summary: 'Complete a test run with results' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  @ApiResponse({ status: 404, description: 'Test run not found' })
  async complete(@Param('id') id: string, @Body() dto: CompleteTestRunDto) {
    const { run } = await this.testRunService.completeTestRun({
      runId: id,
      summary: dto.summary,
    });
    return this.toResponse(run);
  }

  @Put(':id/fail')
  @ApiOperation({ summary: 'Mark a test run as failed' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
  async fail(@Param('id') id: string, @Body() body: { error?: string }) {
    const error = body.error ? new Error(body.error) : undefined;
    const { run } = await this.testRunService.failTestRun(id, error);
    return this.toResponse(run);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel a test run' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestRunResponseDto })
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
