import { Bottleneck } from '../entities/bottleneck.entity.js';
import {
  Recommendation,
  RecommendationMetrics,
} from '../entities/recommendation.entity.js';
import { TestRun } from '../entities/test-run.entity.js';
import {
  BottleneckRepositoryPort,
  BottleneckFilter,
} from '../repositories/bottleneck.repository.js';
import {
  RecommendationRepositoryPort,
  RecommendationFilter,
} from '../repositories/recommendation.repository.js';
import { TestRunRepositoryPort } from '../repositories/test-run.repository.js';
import { PerformanceMetricRepositoryPort } from '../repositories/performance-metric.repository.js';
import { MetricType } from '../value-objects/index.js';
import {
  BottleneckType,
  RecommendationPriority,
} from '../value-objects/index.js';
import { DomainEvent } from '../events/domain-events.js';

export interface DetectBottlenecksInput {
  runId: string;
}

export interface GenerateRecommendationsInput {
  runId: string;
}

export interface AnalysisUseCases {
  detectBottlenecks(
    input: DetectBottlenecksInput,
  ): Promise<{ bottlenecks: Bottleneck[]; events: DomainEvent[] }>;
  getBottlenecks(
    runId: string,
    filter?: BottleneckFilter,
  ): Promise<Bottleneck[]>;
  resolveBottleneck(
    bottleneckId: string,
  ): Promise<{ bottleneck: Bottleneck; events: DomainEvent[] }>;
  generateRecommendations(
    input: GenerateRecommendationsInput,
  ): Promise<{ recommendations: Recommendation[]; events: DomainEvent[] }>;
  getRecommendations(
    runId: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]>;
  startRecommendation(
    recommendationId: string,
  ): Promise<{ recommendation: Recommendation; events: DomainEvent[] }>;
  completeRecommendation(
    recommendationId: string,
    afterMetric?: RecommendationMetrics,
  ): Promise<{ recommendation: Recommendation; events: DomainEvent[] }>;
  verifyRecommendation(
    recommendationId: string,
  ): Promise<{ recommendation: Recommendation; events: DomainEvent[] }>;
  getAnalysisSummary(runId: string): Promise<{
    bottlenecks: {
      total: number;
      byType: Record<string, number>;
      bySeverity: Record<string, number>;
      unresolved: number;
    };
    recommendations: {
      total: number;
      byPriority: Record<string, number>;
      byCategory: Record<string, number>;
      byStatus: Record<string, number>;
    };
  }>;
}

export class AnalysisUseCasesImpl implements AnalysisUseCases {
  constructor(
    private readonly bottleneckRepo: BottleneckRepositoryPort,
    private readonly recommendationRepo: RecommendationRepositoryPort,
    private readonly testRunRepo: TestRunRepositoryPort,
    private readonly metricRepo: PerformanceMetricRepositoryPort,
  ) {}

  async detectBottlenecks(
    input: DetectBottlenecksInput,
  ): Promise<{ bottlenecks: Bottleneck[]; events: DomainEvent[] }> {
    const run = await this.testRunRepo.findById(input.runId);
    if (!run) {
      throw new Error(`Test run not found: ${input.runId}`);
    }

    const bottlenecks: Bottleneck[] = [];

    // 1. CPU Bound detection
    const cpuMetrics = await this.metricRepo.getAggregated(
      input.runId,
      MetricType.CPU_USAGE,
    );
    if (cpuMetrics && cpuMetrics.avg > 80) {
      bottlenecks.push(
        Bottleneck.create({
          runId: input.runId,
          type: BottleneckType.CPU_BOUND,
          severity:
            cpuMetrics.avg > 95
              ? RecommendationPriority.CRITICAL
              : RecommendationPriority.HIGH,
          title: 'High CPU Usage',
          description: `Average CPU usage is ${cpuMetrics.avg.toFixed(1)}%, indicating CPU-bound workload`,
          location: 'Application',
          evidence: {
            metric: 'cpu_usage',
            value: cpuMetrics.avg,
            threshold: 80,
            unit: '%',
            window: '5m',
          },
        }),
      );
    }

    // 2. Memory Leak detection
    const memoryMetrics = await this.metricRepo.getTimeSeries(
      input.runId,
      MetricType.MEMORY_USAGE,
      60000,
    ); // 1min intervals
    if (memoryMetrics.length > 10) {
      const first = memoryMetrics[0].value;
      const last = memoryMetrics[memoryMetrics.length - 1].value;
      const growthPerHour = ((last - first) / memoryMetrics.length) * 60; // MB per hour
      if (growthPerHour > 50) {
        // > 50MB/hour growth
        bottlenecks.push(
          Bottleneck.create({
            runId: input.runId,
            type: BottleneckType.MEMORY_LEAK,
            severity:
              growthPerHour > 200
                ? RecommendationPriority.CRITICAL
                : RecommendationPriority.HIGH,
            title: 'Potential Memory Leak',
            description: `Memory growing at ${growthPerHour.toFixed(1)} MB/hour`,
            location: 'Application',
            evidence: {
              metric: 'memory_usage',
              value: growthPerHour,
              threshold: 50,
              unit: 'MB/hour',
              window: '1h',
              trend: 'increasing',
            },
          }),
        );
      }
    }

    // 3. Slow DB Queries detection
    const responseTimeMetrics = await this.metricRepo.getAggregated(
      input.runId,
      MetricType.RESPONSE_TIME,
    );
    if (responseTimeMetrics && responseTimeMetrics.percentiles[95] > 1000) {
      bottlenecks.push(
        Bottleneck.create({
          runId: input.runId,
          type: BottleneckType.DB_QUERY_SLOW,
          severity:
            responseTimeMetrics.percentiles[95] > 5000
              ? RecommendationPriority.CRITICAL
              : RecommendationPriority.HIGH,
          title: 'Slow Database Queries',
          description: `P95 response time is ${responseTimeMetrics.percentiles[95].toFixed(0)}ms`,
          location: 'Database',
          evidence: {
            metric: 'response_time_p95',
            value: responseTimeMetrics.percentiles[95],
            threshold: 1000,
            unit: 'ms',
            window: '5m',
          },
        }),
      );
    }

    // 4. DB Connection Pool exhaustion
    const dbConnMetrics = await this.metricRepo.getAggregated(
      input.runId,
      MetricType.DB_CONNECTIONS,
    );
    if (dbConnMetrics && dbConnMetrics.max > 90) {
      // Assuming max represents % of pool used
      bottlenecks.push(
        Bottleneck.create({
          runId: input.runId,
          type: BottleneckType.DB_CONNECTION_POOL,
          severity:
            dbConnMetrics.max > 98
              ? RecommendationPriority.CRITICAL
              : RecommendationPriority.HIGH,
          title: 'Database Connection Pool Exhaustion',
          description: `Connection pool usage reached ${dbConnMetrics.max.toFixed(1)}%`,
          location: 'Database',
          evidence: {
            metric: 'db_connections',
            value: dbConnMetrics.max,
            threshold: 90,
            unit: '%',
            window: '1m',
          },
        }),
      );
    }

    // 5. GC Pressure detection
    const gcMetrics = await this.metricRepo.getAggregated(
      input.runId,
      MetricType.GC_PAUSE,
    );
    if (gcMetrics && gcMetrics.avg > 100) {
      bottlenecks.push(
        Bottleneck.create({
          runId: input.runId,
          type: BottleneckType.GC_PRESSURE,
          severity:
            gcMetrics.avg > 500
              ? RecommendationPriority.CRITICAL
              : RecommendationPriority.MEDIUM,
          title: 'Garbage Collection Pressure',
          description: `Average GC pause time is ${gcMetrics.avg.toFixed(1)}ms`,
          location: 'Runtime',
          evidence: {
            metric: 'gc_pause',
            value: gcMetrics.avg,
            threshold: 100,
            unit: 'ms',
            window: '1m',
          },
        }),
      );
    }

    // 6. Event Loop Block detection
    const eventLoopMetrics = await this.metricRepo.getAggregated(
      input.runId,
      MetricType.EVENT_LOOP_LAG,
    );
    if (eventLoopMetrics && eventLoopMetrics.avg > 50) {
      bottlenecks.push(
        Bottleneck.create({
          runId: input.runId,
          type: BottleneckType.EVENT_LOOP_BLOCK,
          severity:
            eventLoopMetrics.avg > 200
              ? RecommendationPriority.CRITICAL
              : RecommendationPriority.HIGH,
          title: 'Event Loop Blocked',
          description: `Event loop lag average is ${eventLoopMetrics.avg.toFixed(1)}ms`,
          location: 'Application',
          evidence: {
            metric: 'event_loop_lag',
            value: eventLoopMetrics.avg,
            threshold: 50,
            unit: 'ms',
            window: '1m',
          },
        }),
      );
    }

    // 7. High Error Rate
    const errorMetrics = await this.metricRepo.getAggregated(
      input.runId,
      MetricType.ERROR_RATE,
    );
    if (errorMetrics && errorMetrics.avg > 1) {
      bottlenecks.push(
        Bottleneck.create({
          runId: input.runId,
          type: BottleneckType.CPU_BOUND, // Reusing type, could add ERROR_RATE type
          severity:
            errorMetrics.avg > 10
              ? RecommendationPriority.CRITICAL
              : RecommendationPriority.HIGH,
          title: 'High Error Rate',
          description: `Error rate is ${errorMetrics.avg.toFixed(2)}%`,
          location: 'Application',
          evidence: {
            metric: 'error_rate',
            value: errorMetrics.avg,
            threshold: 1,
            unit: '%',
            window: '5m',
          },
        }),
      );
    }

    // Save all detected bottlenecks
    const savedBottlenecks = await this.bottleneckRepo.saveMany(bottlenecks);

    const events: DomainEvent[] = [];

    return { bottlenecks: savedBottlenecks, events };
  }

  async getBottlenecks(
    runId: string,
    filter?: BottleneckFilter,
  ): Promise<Bottleneck[]> {
    return this.bottleneckRepo.findByRunId(runId, filter);
  }

  async resolveBottleneck(
    bottleneckId: string,
  ): Promise<{ bottleneck: Bottleneck; events: DomainEvent[] }> {
    const bottleneck = await this.bottleneckRepo.findById(bottleneckId);
    if (!bottleneck) {
      throw new Error(`Bottleneck not found: ${bottleneckId}`);
    }

    bottleneck.resolve();
    const saved = await this.bottleneckRepo.save(bottleneck);

    const events: DomainEvent[] = [];

    return { bottleneck: saved, events };
  }

  async generateRecommendations(
    input: GenerateRecommendationsInput,
  ): Promise<{ recommendations: Recommendation[]; events: DomainEvent[] }> {
    const run = await this.testRunRepo.findById(input.runId);
    if (!run) {
      throw new Error(`Test run not found: ${input.runId}`);
    }

    const bottlenecks = await this.bottleneckRepo.findByRunId(input.runId);
    const recommendations: Recommendation[] = [];

    for (const bottleneck of bottlenecks) {
      const recommendation =
        this.createRecommendationFromBottleneck(bottleneck);
      recommendations.push(recommendation);
    }

    // Add general recommendations based on metrics
    const generalRecs = await this.generateGeneralRecommendations(input.runId);
    recommendations.push(...generalRecs);

    const saved = await this.recommendationRepo.saveMany(recommendations);

    const events: DomainEvent[] = [];

    return { recommendations: saved, events };
  }

  private createRecommendationFromBottleneck(
    bottleneck: Bottleneck,
  ): Recommendation {
    const templates: Record<string, Partial<Recommendation>> = {
      [BottleneckType.CPU_BOUND]: {
        category: 'code',
        title: 'Optimize CPU-intensive operations',
        description:
          'Profile CPU usage to identify hot paths. Consider algorithm optimization, caching, or worker threads.',
        impact: 'Reduce CPU usage by 30-50%',
        effort: 'medium',
      },
      [BottleneckType.MEMORY_LEAK]: {
        category: 'code',
        title: 'Fix memory leak',
        description:
          'Use heap snapshots to identify retained objects. Check for uncleared timers, event listeners, or cache growth.',
        impact: 'Stabilize memory usage',
        effort: 'high',
      },
      [BottleneckType.DB_QUERY_SLOW]: {
        category: 'database',
        title: 'Optimize slow database queries',
        description:
          'Add indexes, optimize query plans, consider caching, or denormalize frequently accessed data.',
        impact: 'Reduce query time by 50-80%',
        effort: 'medium',
      },
      [BottleneckType.DB_CONNECTION_POOL]: {
        category: 'database',
        title: 'Increase database connection pool size',
        description:
          'Adjust pool size based on workload. Consider connection pooling middleware or read replicas.',
        impact: 'Eliminate connection wait times',
        effort: 'low',
      },
      [BottleneckType.GC_PRESSURE]: {
        category: 'code',
        title: 'Reduce garbage collection pressure',
        description:
          'Minimize object allocations in hot paths. Use object pooling, avoid creating objects in loops.',
        impact: 'Reduce GC pauses by 50-70%',
        effort: 'medium',
      },
      [BottleneckType.EVENT_LOOP_BLOCK]: {
        category: 'code',
        title: 'Remove blocking operations from event loop',
        description:
          'Move CPU-intensive work to worker threads. Use async alternatives for I/O operations.',
        impact: 'Reduce event loop lag to < 10ms',
        effort: 'high',
      },
    };

    const template = templates[bottleneck.type] || {
      category: 'general',
      title: `Address ${bottleneck.type}`,
      description: bottleneck.description ?? 'No description provided',
      impact: 'Improve performance',
      effort: 'medium' as const,
    };

    return Recommendation.create({
      runId: bottleneck.runId,
      priority: bottleneck.severity,
      category: template.category ?? 'general',
      title: template.title ?? `Address ${bottleneck.type}`,
      description: template.description ?? 'No description provided',
      impact: template.impact ?? 'Improve performance',
      effort: template.effort ?? 'medium',
    });
  }

  private async generateGeneralRecommendations(
    runId: string,
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    // Check throughput
    const throughput = await this.metricRepo.getAggregated(
      runId,
      MetricType.THROUGHPUT,
    );
    if (throughput && throughput.avg < 100) {
      recommendations.push(
        Recommendation.create({
          runId,
          priority: RecommendationPriority.MEDIUM,
          category: 'architecture',
          title: 'Consider horizontal scaling',
          description:
            'Throughput is below 100 req/s. Consider adding more instances or optimizing request handling.',
          impact: 'Linear throughput increase with instances',
          effort: 'medium',
        }),
      );
    }

    // Check error rate
    const errorRate = await this.metricRepo.getAggregated(
      runId,
      MetricType.ERROR_RATE,
    );
    if (errorRate && errorRate.avg > 0.1) {
      recommendations.push(
        Recommendation.create({
          runId,
          priority: RecommendationPriority.HIGH,
          category: 'code',
          title: 'Investigate and fix errors',
          description: `Error rate is ${errorRate.avg.toFixed(2)}%. Check logs for recurring errors.`,
          impact: 'Improve reliability',
          effort: 'medium',
        }),
      );
    }

    return recommendations;
  }

  async getRecommendations(
    runId: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]> {
    return this.recommendationRepo.findByRunId(runId, filter);
  }

  async startRecommendation(
    recommendationId: string,
  ): Promise<{ recommendation: Recommendation; events: DomainEvent[] }> {
    const recommendation =
      await this.recommendationRepo.findById(recommendationId);
    if (!recommendation) {
      throw new Error(`Recommendation not found: ${recommendationId}`);
    }

    recommendation.startImplementation();
    const saved = await this.recommendationRepo.save(recommendation);

    const events: DomainEvent[] = [];

    return { recommendation: saved, events };
  }

  async completeRecommendation(
    recommendationId: string,
    afterMetric?: RecommendationMetrics,
  ): Promise<{ recommendation: Recommendation; events: DomainEvent[] }> {
    const recommendation =
      await this.recommendationRepo.findById(recommendationId);
    if (!recommendation) {
      throw new Error(`Recommendation not found: ${recommendationId}`);
    }

    recommendation.completeImplementation(afterMetric);

    const saved = await this.recommendationRepo.save(recommendation);

    const events: DomainEvent[] = [];

    return { recommendation: saved, events };
  }

  async verifyRecommendation(
    recommendationId: string,
  ): Promise<{ recommendation: Recommendation; events: DomainEvent[] }> {
    const recommendation =
      await this.recommendationRepo.findById(recommendationId);
    if (!recommendation) {
      throw new Error(`Recommendation not found: ${recommendationId}`);
    }

    recommendation.verify();
    const saved = await this.recommendationRepo.save(recommendation);

    const events: DomainEvent[] = [];

    return { recommendation: saved, events };
  }

  async getAnalysisSummary(runId: string): Promise<{
    bottlenecks: {
      total: number;
      byType: Record<string, number>;
      bySeverity: Record<string, number>;
      unresolved: number;
    };
    recommendations: {
      total: number;
      byPriority: Record<string, number>;
      byCategory: Record<string, number>;
      byStatus: Record<string, number>;
    };
  }> {
    const [bottlenecks, recommendations] = await Promise.all([
      this.bottleneckRepo.findByRunId(runId),
      this.recommendationRepo.findByRunId(runId),
    ]);

    const bottleneckStats = {
      total: bottlenecks.length,
      byType: bottlenecks.reduce(
        (acc, b) => {
          acc[b.type] = (acc[b.type] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      bySeverity: bottlenecks.reduce(
        (acc, b) => {
          acc[b.severity] = (acc[b.severity] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      unresolved: bottlenecks.filter((b) => !b.isResolved).length,
    };

    const recommendationStats = {
      total: recommendations.length,
      byPriority: recommendations.reduce(
        (acc, r) => {
          acc[r.priority] = (acc[r.priority] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      byCategory: recommendations.reduce(
        (acc, r) => {
          acc[r.category] = (acc[r.category] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      byStatus: recommendations.reduce(
        (acc, r) => {
          acc[r.status] = (acc[r.status] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };

    return {
      bottlenecks: bottleneckStats,
      recommendations: recommendationStats,
    };
  }
}
