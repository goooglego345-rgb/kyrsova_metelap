import { PerformanceMetric } from '../entities/performance-metric.entity.js';
import { MetricType } from '../value-objects/index.js';

export interface MetricFilter {
  runId?: string;
  type?: MetricType;
  endpoint?: string;
  percentile?: string | number;
  since?: Date;
  until?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'timestamp' | 'value';
  sortOrder?: 'asc' | 'desc';
}

export interface AggregatedMetric {
  type: MetricType;
  count: number;
  min: number;
  max: number;
  avg: number;
  sum: number;
  percentiles: Record<number, number>; // p50, p95, p99, etc.
}

export interface TimeSeriesPoint {
  timestamp: Date;
  value: number;
}

export interface PerformanceMetricRepositoryPort {
  save(metric: PerformanceMetric): Promise<PerformanceMetric>;
  saveMany(metrics: PerformanceMetric[]): Promise<PerformanceMetric[]>;
  findById(id: string): Promise<PerformanceMetric | null>;
  findAll(filter?: MetricFilter): Promise<PerformanceMetric[]>;
  findByRunId(
    runId: string,
    filter?: MetricFilter,
  ): Promise<PerformanceMetric[]>;

  // Aggregations
  getAggregated(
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

  // Bulk operations
  deleteByRunId(runId: string): Promise<number>;
  count(filter?: MetricFilter): Promise<number>;
}
