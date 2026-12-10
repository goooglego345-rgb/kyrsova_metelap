import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { BaselineService } from '../../../application/services/baseline.service.js';
import {
  CreateBaselineDto,
  BaselineFilterDto,
  BaselineResponseDto,
  CompareRunsDto,
  TestComparisonResponseDto,
} from '../../../application/dto/baseline.dto.js';

@ApiTags('Baselines & Comparisons')
@Controller('baselines')
export class BaselineController {
  constructor(private readonly baselineService: BaselineService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new system baseline' })
  @ApiResponse({ status: 201, type: BaselineResponseDto })
  async create(@Body() dto: CreateBaselineDto) {
    return this.baselineService.createBaseline(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all baselines with optional filtering' })
  @ApiResponse({ status: 200, type: [BaselineResponseDto] })
  async findAll(@Query() filter: BaselineFilterDto) {
    return this.baselineService.listBaselines(filter);
  }

  @Get('active/:environment')
  @ApiOperation({ summary: 'Get active baseline for an environment' })
  @ApiParam({
    name: 'environment',
    enum: ['development', 'staging', 'production'],
  })
  @ApiResponse({ status: 200, type: BaselineResponseDto })
  async getActive(
    @Param('environment') environment: 'development' | 'staging' | 'production',
  ) {
    return this.baselineService.getActiveBaseline(environment);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a baseline by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: BaselineResponseDto })
  async findOne(@Param('id') id: string) {
    const baseline = await this.baselineService.getBaseline(id);
    if (!baseline) {
      throw new Error('Baseline not found');
    }
    return baseline;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update baseline metrics' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: BaselineResponseDto })
  async update(@Param('id') id: string, @Body() metrics: any) {
    return this.baselineService.updateBaseline(id, metrics);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a baseline' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Baseline deleted' })
  async delete(@Param('id') id: string) {
    await this.baselineService.deleteBaseline(id);
  }

  @Post('compare')
  @ApiOperation({ summary: 'Compare two test runs' })
  @ApiResponse({ status: 201, type: TestComparisonResponseDto })
  async compare(@Body() dto: CompareRunsDto) {
    return this.baselineService.createComparison(dto);
  }

  @Get('compare/:id')
  @ApiOperation({ summary: 'Get a comparison by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: TestComparisonResponseDto })
  async getComparison(@Param('id') id: string) {
    const comparison = await this.baselineService.getComparison(id);
    if (!comparison) {
      throw new Error('Comparison not found');
    }
    return comparison;
  }

  @Get('compare/baseline/:baselineRunId')
  @ApiOperation({ summary: 'Get comparisons for a baseline run' })
  @ApiParam({ name: 'baselineRunId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [TestComparisonResponseDto] })
  async getByBaselineRun(@Param('baselineRunId') baselineRunId: string) {
    return this.baselineService.getComparisonsByBaseline(baselineRunId);
  }

  @Get('compare/baseline/:baselineId/run/:runId')
  @ApiOperation({ summary: 'Compare a run with a baseline' })
  @ApiParam({ name: 'baselineId', format: 'uuid' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Comparison results' })
  async compareWithBaseline(
    @Param('baselineId') baselineId: string,
    @Param('runId') runId: string,
  ) {
    return this.baselineService.compareWithBaseline(baselineId, runId);
  }
}
