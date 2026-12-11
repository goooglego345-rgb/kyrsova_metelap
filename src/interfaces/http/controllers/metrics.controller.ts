import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiSecurity,
} from '@nestjs/swagger';
import { MetricsService } from '../../../application/services/metrics.service.js';
import {
  CollectMetricsDto,
  MetricFilterDto,
  AggregatedMetricResponseDto,
  TimeSeriesPointResponseDto,
  MetricsSummaryResponseDto,
  PercentilesResponseDto,
} from '../../../application/dto/metrics.dto.js';
import { MetricType } from '../../../domain/value-objects/metric-type.js';
import { Roles, UserRole } from '../../../infrastructure/security/roles.decorator.js';
import { RolesGuard } from '../../../infrastructure/security/roles.guard.js';

@ApiTags('Metrics')
@ApiSecurity('x-api-key')
@UseGuards(RolesGuard)
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post('collect')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Collect metrics for a test run' })
  @ApiResponse({ status: 201, description: 'Metrics collected' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async collect(@Body() dto: CollectMetricsDto) {
    return this.metricsService.collectMetrics({
      runId: dto.runId,
      metrics: dto.metrics.map((m) => ({
        type: m.type,
        timestamp: m.timestamp,
        value: m.value,
        labels: m.labels ? { ...m.labels } : undefined,
        metadata: m.metadata,
      })),
    });
  }

  @Get('run/:runId')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get metrics for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'List of metrics' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getMetrics(
    @Param('runId') runId: string,
    @Query() filter: MetricFilterDto,
  ) {
    return this.metricsService.getMetrics(runId, filter);
  }

  @Get('run/:runId/summary')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get aggregated metrics summary for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: MetricsSummaryResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getSummary(@Param('runId') runId: string) {
    return this.metricsService.getSummary(runId);
  }

  @Get('run/:runId/aggregated/:type')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get aggregated metrics for a specific type' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiParam({ name: 'type', enum: MetricType })
  @ApiResponse({ status: 200, type: AggregatedMetricResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getAggregated(
    @Param('runId') runId: string,
    @Param('type') type: MetricType,
    @Query() filter: MetricFilterDto,
  ) {
    return this.metricsService.getAggregatedMetrics(runId, type, filter);
  }

  @Get('run/:runId/timeseries/:type')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get time series data for a metric type' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiParam({ name: 'type', enum: MetricType })
  @ApiQuery({
    name: 'intervalMs',
    required: false,
    type: Number,
    description: 'Interval in milliseconds (default: 60000)',
  })
  @ApiResponse({ status: 200, type: [TimeSeriesPointResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getTimeSeries(
    @Param('runId') runId: string,
    @Param('type') type: MetricType,
    @Query('intervalMs') intervalMs: number = 60000,
    @Query() filter: MetricFilterDto,
  ) {
    return this.metricsService.getTimeSeries(runId, type, intervalMs, filter);
  }

  @Get('run/:runId/percentiles/:type')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get percentiles for a metric type' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiParam({ name: 'type', enum: MetricType })
  @ApiQuery({
    name: 'percentiles',
    required: false,
    description: 'Comma-separated percentiles (default: 50,90,95,99)',
  })
  @ApiResponse({ status: 200, type: PercentilesResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getPercentiles(
    @Param('runId') runId: string,
    @Param('type') type: MetricType,
    @Query('percentiles') percentiles?: string,
    @Query() filter?: MetricFilterDto,
  ) {
    const p = percentiles
      ? percentiles.split(',').map(Number)
      : [50, 90, 95, 99];
    return this.metricsService.getPercentiles(runId, type, p, filter);
  }
}
