import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { BaselineService } from '../../../application/services/baseline.service.js';
import {
  CreateBaselineDto,
  BaselineFilterDto,
  BaselineResponseDto,
  CompareRunsDto,
  TestComparisonResponseDto,
} from '../../../application/dto/baseline.dto.js';
import { Roles, UserRole } from '../../../infrastructure/security/roles.decorator.js';
import { RolesGuard } from '../../../infrastructure/security/roles.guard.js';

@ApiTags('Baselines & Comparisons')
@ApiSecurity('x-api-key')
@UseGuards(RolesGuard)
@Controller('baselines')
export class BaselineController {
  constructor(private readonly baselineService: BaselineService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new system baseline' })
  @ApiResponse({ status: 201, type: BaselineResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(@Body() dto: CreateBaselineDto) {
    return this.baselineService.createBaseline(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List all baselines with optional filtering' })
  @ApiResponse({ status: 200, type: [BaselineResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async findAll(@Query() filter: BaselineFilterDto) {
    return this.baselineService.listBaselines(filter);
  }

  @Get('active/:environment')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get active baseline for an environment' })
  @ApiParam({
    name: 'environment',
    enum: ['development', 'staging', 'production'],
  })
  @ApiResponse({ status: 200, type: BaselineResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getActive(
    @Param('environment') environment: 'development' | 'staging' | 'production',
  ) {
    return this.baselineService.getActiveBaseline(environment);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get a baseline by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: BaselineResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async findOne(@Param('id') id: string) {
    const baseline = await this.baselineService.getBaseline(id);
    if (!baseline) {
      throw new Error('Baseline not found');
    }
    return baseline;
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update baseline metrics' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: BaselineResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async update(@Param('id') id: string, @Body() metrics: any) {
    return this.baselineService.updateBaseline(id, metrics);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a baseline' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Baseline deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async delete(@Param('id') id: string) {
    await this.baselineService.deleteBaseline(id);
  }

  @Post('compare')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Compare two test runs' })
  @ApiResponse({ status: 201, type: TestComparisonResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async compare(@Body() dto: CompareRunsDto) {
    return this.baselineService.createComparison(dto);
  }

  @Get('compare/:id')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get a comparison by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestComparisonResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getComparison(@Param('id') id: string) {
    const comparison = await this.baselineService.getComparison(id);
    if (!comparison) {
      throw new Error('Comparison not found');
    }
    return comparison;
  }

  @Get('compare/baseline/:baselineRunId')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get comparisons for a baseline run' })
  @ApiParam({ name: 'baselineRunId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [TestComparisonResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getByBaselineRun(@Param('baselineRunId') baselineRunId: string) {
    return this.baselineService.getComparisonsByBaseline(baselineRunId);
  }

  @Get('compare/baseline/:baselineId/run/:runId')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Compare a run with a baseline' })
  @ApiParam({ name: 'baselineId', format: 'uuid' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Comparison results' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async compareWithBaseline(
    @Param('baselineId') baselineId: string,
    @Param('runId') runId: string,
  ) {
    return this.baselineService.compareWithBaseline(baselineId, runId);
  }
}
