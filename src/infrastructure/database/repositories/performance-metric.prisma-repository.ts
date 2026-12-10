import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  PerformanceMetricRepositoryPort,
  MetricFilter,
  AggregatedMetric,
  TimeSeriesPoint,
} from '../../../domain/repositories/performance-metric.repository.js';
import { PerformanceMetric } from '../../../domain/entities/performance-metric.entity.js';
import { MetricType } from '../../../domain/value-objects/index.js';
import { Prisma } from '@prisma/client';

@Injectable()
export class PerformanceMetricPrismaRepository implements PerformanceMetricRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(metric: PerformanceMetric): Promise<PerformanceMetric> {
    const props = metric.toPersistence();
    const saved = await this.prisma.performanceMetric.create({
      data: this.toPrismaCreate(props),
    });
    return PerformanceMetric.fromPersistence(this.toDomain(saved));
  }

  async saveMany(metrics: PerformanceMetric[]): Promise<PerformanceMetric[]> {
    if (metrics.length === 0) return [];

    const data = metrics.map((m) => this.toPrismaCreate(m.toPersistence()));
    await this.prisma.performanceMetric.createMany({ data });

    // Return the metrics with generated IDs (approximate)
    return metrics;
  }

  async findById(id: string): Promise<PerformanceMetric | null> {
    const found = await this.prisma.performanceMetric.findUnique({
      where: { id },
    });
    return found
      ? PerformanceMetric.fromPersistence(this.toDomain(found))
      : null;
  }

  async findAll(filter?: MetricFilter): Promise<PerformanceMetric[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.performanceMetric.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) =>
      PerformanceMetric.fromPersistence(this.toDomain(f)),
    );
  }

  async findByRunId(
    runId: string,
    filter?: MetricFilter,
  ): Promise<PerformanceMetric[]> {
    const where = { runId, ...this.buildWhere(filter) };
    const found = await this.prisma.performanceMetric.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) =>
      PerformanceMetric.fromPersistence(this.toDomain(f)),
    );
  }

  async getAggregated(
    runId: string,
    type: MetricType,
    filter?: MetricFilter,
  ): Promise<AggregatedMetric | null> {
    const where = { runId, type, ...this.buildWhere(filter) };
    const metrics = await this.prisma.performanceMetric.findMany({ where });

    if (metrics.length === 0) return null;

    const values = metrics.map((m) => m.value).sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    const count = values.length;

    return {
      type,
      count,
      min: values[0],
      max: values[count - 1],
      avg: sum / count,
      sum,
      percentiles: {
        50: this.percentile(values, 50),
        90: this.percentile(values, 90),
        95: this.percentile(values, 95),
        99: this.percentile(values, 99),
      },
    };
  }

  async getTimeSeries(
    runId: string,
    type: MetricType,
    intervalMs: number,
    filter?: MetricFilter,
  ): Promise<TimeSeriesPoint[]> {
    const where = { runId, type, ...this.buildWhere(filter) };
    const metrics = await this.prisma.performanceMetric.findMany({
      where,
      orderBy: { timestamp: 'asc' },
    });

    if (metrics.length === 0) return [];

    // Group by interval
    const buckets = new Map<number, number[]>();
    for (const m of metrics) {
      const bucket =
        Math.floor(m.timestamp.getTime() / intervalMs) * intervalMs;
      if (!buckets.has(bucket)) buckets.set(bucket, []);
      buckets.get(bucket)!.push(m.value);
    }

    return Array.from(buckets.entries())
      .map(([timestamp, values]) => ({
        timestamp: new Date(timestamp),
        value: values.reduce((a, b) => a + b, 0) / values.length,
      }))
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async getPercentiles(
    runId: string,
    type: MetricType,
    percentiles: number[],
    filter?: MetricFilter,
  ): Promise<Record<number, number>> {
    const where = { runId, type, ...this.buildWhere(filter) };
    const metrics = await this.prisma.performanceMetric.findMany({ where });

    if (metrics.length === 0) {
      return Object.fromEntries(percentiles.map((p) => [p, 0]));
    }

    const values = metrics.map((m) => m.value).sort((a, b) => a - b);
    const result: Record<number, number> = {};

    for (const p of percentiles) {
      result[p] = this.percentile(values, p);
    }

    return result;
  }

  async deleteByRunId(runId: string): Promise<number> {
    const result = await this.prisma.performanceMetric.deleteMany({
      where: { runId },
    });
    return result.count;
  }

  async count(filter?: MetricFilter): Promise<number> {
    return this.prisma.performanceMetric.count({
      where: this.buildWhere(filter),
    });
  }

  private buildWhere(filter?: MetricFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.type) where.type = filter.type;
    if (filter.endpoint)
      where.labels = { path: ['endpoint'], equals: filter.endpoint };
    if (filter.percentile)
      where.labels = { path: ['percentile'], equals: filter.percentile };
    if (filter.since || filter.until) {
      where.timestamp = {};
      if (filter.since) where.timestamp.gte = filter.since;
      if (filter.until) where.timestamp.lte = filter.until;
    }

    return where;
  }

  private buildOrderBy(filter?: MetricFilter) {
    const sortBy = filter?.sortBy || 'timestamp';
    const sortOrder = filter?.sortOrder || 'asc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      runId: props.runId,
      type: props.type,
      timestamp: props.timestamp,
      value: props.value,
      labels: props.labels,
      metadata: props.metadata,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      runId: prisma.runId,
      type: prisma.type as MetricType,
      timestamp: prisma.timestamp,
      value: prisma.value,
      labels: prisma.labels,
      metadata: prisma.metadata,
    };
  }

  private percentile(sortedValues: number[], p: number): number {
    if (sortedValues.length === 0) return 0;
    const index = Math.ceil((p / 100) * sortedValues.length) - 1;
    return sortedValues[Math.max(0, index)];
  }
}
