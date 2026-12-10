import { Inject, Injectable } from '@nestjs/common';
import type {
  SystemBaselineRepositoryPort,
  SystemBaselineFilter,
} from '../../domain/repositories/system-baseline.repository.js';
import type {
  TestComparisonRepositoryPort,
  TestComparisonFilter,
} from '../../domain/repositories/test-comparison.repository.js';
import type { TestRunRepositoryPort } from '../../domain/repositories/test-run.repository.js';
import { SystemBaseline } from '../../domain/entities/system-baseline.entity.js';
import { TestComparison } from '../../domain/entities/test-comparison.entity.js';
import { TestRunSummary } from '../../domain/entities/test-run.entity.js';
import {
  SYSTEM_BASELINE_REPOSITORY,
  TEST_COMPARISON_REPOSITORY,
  TEST_RUN_REPOSITORY,
} from '../../infrastructure/database/database.module.js';

@Injectable()
export class BaselineService {
  constructor(
    @Inject(SYSTEM_BASELINE_REPOSITORY)
    private readonly baselineRepo: SystemBaselineRepositoryPort,
    @Inject(TEST_COMPARISON_REPOSITORY)
    private readonly comparisonRepo: TestComparisonRepositoryPort,
    @Inject(TEST_RUN_REPOSITORY)
    private readonly testRunRepo: TestRunRepositoryPort,
  ) {}

  async createBaseline(input: {
    name: string;
    description?: string;
    environment: 'development' | 'staging' | 'production';
    metrics: any;
  }): Promise<SystemBaseline> {
    const { SystemBaseline } =
      await import('../../domain/entities/system-baseline.entity.js');
    const baseline = SystemBaseline.create(input);
    return this.baselineRepo.save(baseline);
  }

  async getBaseline(id: string): Promise<SystemBaseline | null> {
    return this.baselineRepo.findById(id);
  }

  async getBaselineByName(name: string): Promise<SystemBaseline | null> {
    return this.baselineRepo.findByName(name);
  }

  async listBaselines(
    filter?: SystemBaselineFilter,
  ): Promise<SystemBaseline[]> {
    return this.baselineRepo.findAll(filter);
  }

  async getActiveBaseline(environment: string): Promise<SystemBaseline | null> {
    return this.baselineRepo.findActiveByEnvironment(environment);
  }

  async updateBaseline(id: string, metrics: any): Promise<SystemBaseline> {
    const baseline = await this.baselineRepo.findById(id);
    if (!baseline) {
      throw new Error(`Baseline not found: ${id}`);
    }
    baseline.updateMetrics(metrics);
    return this.baselineRepo.save(baseline);
  }

  async deleteBaseline(id: string): Promise<void> {
    await this.baselineRepo.delete(id);
  }

  async createComparison(input: {
    name: string;
    baselineRunId: string;
    compareRunId: string;
  }): Promise<TestComparison> {
    const baselineRun = await this.testRunRepo.findById(input.baselineRunId);
    const compareRun = await this.testRunRepo.findById(input.compareRunId);

    if (!baselineRun || !compareRun) {
      throw new Error('One or both test runs not found');
    }

    if (!baselineRun.summary || !compareRun.summary) {
      throw new Error('Both test runs must have summaries to compare');
    }

    const results = this.compareSummaries(
      baselineRun.summary,
      compareRun.summary,
    );

    const { TestComparison } =
      await import('../../domain/entities/test-comparison.entity.js');
    const comparison = TestComparison.create(
      input.name,
      input.baselineRunId,
      input.compareRunId,
      results,
    );

    return this.comparisonRepo.save(comparison);
  }

  async getComparison(id: string): Promise<TestComparison | null> {
    return this.comparisonRepo.findById(id);
  }

  async listComparisons(
    filter?: TestComparisonFilter,
  ): Promise<TestComparison[]> {
    return this.comparisonRepo.findAll(filter);
  }

  async getComparisonsByBaseline(
    baselineRunId: string,
  ): Promise<TestComparison[]> {
    return this.comparisonRepo.findByBaselineRun(baselineRunId);
  }

  async compareWithBaseline(baselineId: string, runId: string): Promise<any> {
    const baseline = await this.baselineRepo.findById(baselineId);
    const run = await this.testRunRepo.findById(runId);

    if (!baseline || !run || !run.summary) {
      throw new Error('Baseline or run not found');
    }

    const currentMetrics = this.convertSummaryToBaselineMetrics(run.summary);
    return baseline.compareWith(currentMetrics);
  }

  private convertSummaryToBaselineMetrics(summary: TestRunSummary): {
    responseTime: { avg: number; p50: number; p95: number; p99: number };
    throughput: number;
    errorRate: number;
    cpuUsage: { avg: number; max: number };
    memoryUsage: { avg: number; max: number };
  } {
    return {
      responseTime: {
        avg: summary.avgResponseTime,
        p50: summary.p50ResponseTime,
        p95: summary.p95ResponseTime,
        p99: summary.p99ResponseTime,
      },
      throughput: summary.throughput,
      errorRate: summary.errorRate,
      cpuUsage: {
        avg: summary.avgCpuUsage,
        max: summary.avgCpuUsage, // TestRunSummary doesn't have max CPU, using avg
      },
      memoryUsage: {
        avg: summary.avgMemoryUsage,
        max: summary.peakMemoryUsage,
      },
    };
  }

  private compareSummaries(
    baseline: TestRunSummary,
    comparison: TestRunSummary,
  ): any[] {
    const results: any[] = [];

    const compare = (
      metric: string,
      baselineVal: number,
      compareVal: number,
      higherIsBetter: boolean,
    ) => {
      const delta = compareVal - baselineVal;
      const deltaPercent = baselineVal !== 0 ? (delta / baselineVal) * 100 : 0;
      const improved = higherIsBetter ? delta > 0 : delta < 0;

      results.push({
        metric,
        baseline: baselineVal,
        comparison: compareVal,
        delta,
        deltaPercent,
        improved,
      });
    };

    // Response time - lower is better
    compare(
      'responseTime.avg',
      baseline.avgResponseTime,
      comparison.avgResponseTime,
      false,
    );
    compare(
      'responseTime.p50',
      baseline.p50ResponseTime,
      comparison.p50ResponseTime,
      false,
    );
    compare(
      'responseTime.p95',
      baseline.p95ResponseTime,
      comparison.p95ResponseTime,
      false,
    );
    compare(
      'responseTime.p99',
      baseline.p99ResponseTime,
      comparison.p99ResponseTime,
      false,
    );

    // Throughput - higher is better
    compare('throughput', baseline.throughput, comparison.throughput, true);

    // Error rate - lower is better
    compare('errorRate', baseline.errorRate, comparison.errorRate, false);

    // CPU - lower is better
    compare(
      'cpuUsage.avg',
      baseline.avgCpuUsage,
      comparison.avgCpuUsage,
      false,
    );

    // Memory - lower is better
    compare(
      'memoryUsage.avg',
      baseline.avgMemoryUsage,
      comparison.avgMemoryUsage,
      false,
    );

    return results;
  }
}
