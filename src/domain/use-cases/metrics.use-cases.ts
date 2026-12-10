import { PerformanceMetric } from '../entities/performance-metric.entity.js';
import {
  PerformanceMetricRepositoryPort,
  MetricFilter,
  AggregatedMetric,
  TimeSeriesPoint,
} from '../repositories/performance-metric.repository.js';
import { MetricType } from '../value-objects/index.js';
import { DomainEvent } from '../events/domain-events.js';

export interface CollectMetricsInput {
  runId: string;
  metrics: {
    type: MetricType;
    timestamp: Date;
    value: number;
    labels?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
  }[];
}

export interface MetricsUseCases {
  collectMetrics(
    input: CollectMetricsInput,
  ): Promise<{ metrics: PerformanceMetric[]; events: DomainEvent[] }>;
  getMetrics(
    runId: string,
    filter?: MetricFilter,
  ): Promise<PerformanceMetric[]>;
  getAggregatedMetrics(
    runId: string,
    type: MetricType,
    filter?: MetricFilter,
  ): Promise<AggregatedMetric | null>;
  getTimeSeries(
    runId: string,
    type: MetricType,
    intervalMs: number,
    filter?: MetricFilter,
  ): Promise<TimeSeriesPoint[]>;
  getPercentiles(
    runId: string,
    type: MetricType,
    percentiles: number[],
    filter?: MetricFilter,
  ): Promise<Record<number, number>>;
  getSummary(runId: string): Promise<Record<MetricType, AggregatedMetric>>;
}

export class MetricsUseCasesImpl implements MetricsUseCases {
  constructor(private readonly metricRepo: PerformanceMetricRepositoryPort) {}

  async collectMetrics(
    input: CollectMetricsInput,
  ): Promise<{ metrics: PerformanceMetric[]; events: DomainEvent[] }> {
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

    const events: DomainEvent[] = [];

    return { metrics: saved, events };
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
    const types = Object.values(MetricType);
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
