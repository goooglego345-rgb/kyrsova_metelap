import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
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

@ApiTags('Metrics')
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post('collect')
  @ApiOperation({ summary: 'Collect metrics for a test run' })
  @ApiResponse({ status: 201, description: 'Metrics collected' })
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
  @ApiOperation({ summary: 'Get metrics for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'List of metrics' })
  async getMetrics(
    @Param('runId') runId: string,
    @Query() filter: MetricFilterDto,
  ) {
    return this.metricsService.getMetrics(runId, filter);
  }

  @Get('run/:runId/summary')
  @ApiOperation({ summary: 'Get aggregated metrics summary for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: MetricsSummaryResponseDto })
  async getSummary(@Param('runId') runId: string) {
    return this.metricsService.getSummary(runId);
  }

  @Get('run/:runId/aggregated/:type')
  @ApiOperation({ summary: 'Get aggregated metrics for a specific type' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiParam({ name: 'type', enum: MetricType })
  @ApiResponse({ status: 200, type: AggregatedMetricResponseDto })
  async getAggregated(
    @Param('runId') runId: string,
    @Param('type') type: MetricType,
    @Query() filter: MetricFilterDto,
  ) {
    return this.metricsService.getAggregatedMetrics(runId, type, filter);
  }

  @Get('run/:runId/timeseries/:type')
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
  async getTimeSeries(
    @Param('runId') runId: string,
    @Param('type') type: MetricType,
    @Query('intervalMs') intervalMs: number = 60000,
    @Query() filter: MetricFilterDto,
  ) {
    return this.metricsService.getTimeSeries(runId, type, intervalMs, filter);
  }

  @Get('run/:runId/percentiles/:type')
  @ApiOperation({ summary: 'Get percentiles for a metric type' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiParam({ name: 'type', enum: MetricType })
  @ApiQuery({
    name: 'percentiles',
    required: false,
    description: 'Comma-separated percentiles (default: 50,90,95,99)',
  })
  @ApiResponse({ status: 200, type: PercentilesResponseDto })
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
