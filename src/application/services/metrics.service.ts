import { Inject, Injectable } from '@nestjs/common';
import {
  MetricsUseCases,
  CollectMetricsInput,
} from '../../domain/use-cases/metrics.use-cases.js';
import type {
  PerformanceMetricRepositoryPort,
  MetricFilter,
  AggregatedMetric,
  TimeSeriesPoint,
} from '../../domain/repositories/performance-metric.repository.js';
import { PerformanceMetric } from '../../domain/entities/performance-metric.entity.js';
import { MetricType } from '../../domain/value-objects/metric-type.js';
import { PERFORMANCE_METRIC_REPOSITORY } from '../../infrastructure/database/database.module.js';

@Injectable()
export class MetricsService implements MetricsUseCases {
  constructor(
    @Inject(PERFORMANCE_METRIC_REPOSITORY)
    private readonly metricRepo: PerformanceMetricRepositoryPort,
  ) {}

  async collectMetrics(
    input: CollectMetricsInput,
  ): Promise<{ metrics: PerformanceMetric[]; events: any[] }> {
    const metrics = input.metrics.map((m) =>
      PerformanceMetric.create({
        runId: input.runId,
        type: m.type,
        timestamp: m.timestamp,
        value: m.value,
        labels: m.labels,
        metadata: m.metadata,
      }),
    );

    const saved = await this.metricRepo.saveMany(metrics);
    return { metrics: saved, events: [] };
  }

  async getMetrics(
    runId: string,
    filter?: MetricFilter,
  ): Promise<PerformanceMetric[]> {
    return this.metricRepo.findByRunId(runId, filter);
  }

  async getAggregatedMetrics(
    runId: string,
    type: MetricType,
    filter?: MetricFilter,
  ): Promise<AggregatedMetric | null> {
    return this.metricRepo.getAggregated(runId, type, filter);
  }

  async getTimeSeries(
    runId: string,
    type: MetricType,
    intervalMs: number,
    filter?: MetricFilter,
  ): Promise<TimeSeriesPoint[]> {
    return this.metricRepo.getTimeSeries(runId, type, intervalMs, filter);
  }

  async getPercentiles(
    runId: string,
    type: MetricType,
    percentiles: number[],
    filter?: MetricFilter,
  ): Promise<Record<number, number>> {
    return this.metricRepo.getPercentiles(runId, type, percentiles, filter);
  }

  async getSummary(
    runId: string,
  ): Promise<Record<MetricType, AggregatedMetric>> {
    const { MetricType: MT } =
      await import('../../domain/value-objects/metric-type.js');
    const types = Object.values(MT);
    const summary: Partial<Record<MetricType, AggregatedMetric>> = {};

    for (const type of types) {
      const aggregated = await this.metricRepo.getAggregated(runId, type);
      if (aggregated) {
        summary[type] = aggregated;
      }
    }

    return summary as Record<MetricType, AggregatedMetric>;
  }
}
