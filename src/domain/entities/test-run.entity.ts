import { RunStatus } from '../value-objects/index.js';
import { PerformanceMetric } from './performance-metric.entity.js';
import { Bottleneck } from './bottleneck.entity.js';
import { Recommendation } from './recommendation.entity.js';
import { ProfilingSession } from './profiling-session.entity.js';
import { MetricType } from '../value-objects/metric-type.js';

export interface TestRunSummary {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  avgResponseTime: number;
  p50ResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  throughput: number; // req/s
  errorRate: number; // %
  avgCpuUsage: number;
  avgMemoryUsage: number;
  peakMemoryUsage: number;
}

export interface TestRunProps {
  id: string;
  scenarioId: string;
  status: RunStatus;
  configSnapshot: Record<string, unknown>;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  summary?: TestRunSummary;
  metrics: PerformanceMetric[];
  bottlenecks: Bottleneck[];
  recommendations: Recommendation[];
  profilingSessions: ProfilingSession[];
}

export class TestRun {
  private readonly props: TestRunProps;

  private constructor(props: TestRunProps) {
    this.props = props;
  }

  static create(
    scenarioId: string,
    configSnapshot: Record<string, unknown>,
  ): TestRun {
    const now = new Date();
    return new TestRun({
      id: crypto.randomUUID(),
      scenarioId,
      status: RunStatus.PENDING,
      configSnapshot,
      createdAt: now,
      updatedAt: now,
      metrics: [],
      bottlenecks: [],
      recommendations: [],
      profilingSessions: [],
    });
  }

  static fromPersistence(props: TestRunProps): TestRun {
    return new TestRun(props);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }
  get scenarioId(): string {
    return this.props.scenarioId;
  }
  get status(): RunStatus {
    return this.props.status;
  }
  get configSnapshot(): Record<string, unknown> {
    return this.props.configSnapshot;
  }
  get startedAt(): Date | undefined {
    return this.props.startedAt;
  }
  get completedAt(): Date | undefined {
    return this.props.completedAt;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
  get summary(): TestRunSummary | undefined {
    return this.props.summary;
  }
  get metrics(): PerformanceMetric[] {
    return [...this.props.metrics];
  }
  get bottlenecks(): Bottleneck[] {
    return [...this.props.bottlenecks];
  }
  get recommendations(): Recommendation[] {
    return [...this.props.recommendations];
  }
  get profilingSessions(): ProfilingSession[] {
    return [...this.props.profilingSessions];
  }

  // Business logic methods
  start(): void {
    if (this.props.status !== RunStatus.PENDING) {
      throw new Error('Test run can only be started from PENDING status');
    }
    this.props.status = RunStatus.RUNNING;
    this.props.startedAt = new Date();
    this.props.updatedAt = new Date();
  }

  complete(summary: TestRunSummary): void {
    if (this.props.status !== RunStatus.RUNNING) {
      throw new Error('Test run can only be completed from RUNNING status');
    }
    this.props.status = RunStatus.COMPLETED;
    this.props.completedAt = new Date();
    this.props.summary = summary;
    this.props.updatedAt = new Date();
  }

  fail(error?: Error): void {
    this.props.status = RunStatus.FAILED;
    this.props.completedAt = new Date();
    this.props.updatedAt = new Date();
    // Could store error info in summary or separate field
  }

  cancel(): void {
    if (this.props.status === RunStatus.COMPLETED) {
      throw new Error('Cannot cancel completed test run');
    }
    this.props.status = RunStatus.CANCELLED;
    this.props.completedAt = new Date();
    this.props.updatedAt = new Date();
  }

  addMetric(metric: PerformanceMetric): void {
    this.props.metrics.push(metric);
    this.props.updatedAt = new Date();
  }

  addMetrics(metrics: PerformanceMetric[]): void {
    this.props.metrics.push(...metrics);
    this.props.updatedAt = new Date();
  }

  addBottleneck(bottleneck: Bottleneck): void {
    this.props.bottlenecks.push(bottleneck);
    this.props.updatedAt = new Date();
  }

  addBottlenecks(bottlenecks: Bottleneck[]): void {
    this.props.bottlenecks.push(...bottlenecks);
    this.props.updatedAt = new Date();
  }

  addRecommendation(recommendation: Recommendation): void {
    this.props.recommendations.push(recommendation);
    this.props.updatedAt = new Date();
  }

  addRecommendations(recommendations: Recommendation[]): void {
    this.props.recommendations.push(...recommendations);
    this.props.updatedAt = new Date();
  }

  addProfilingSession(session: ProfilingSession): void {
    this.props.profilingSessions.push(session);
    this.props.updatedAt = new Date();
  }

  getMetricsByType(type: MetricType): PerformanceMetric[] {
    return this.props.metrics.filter((m) => m.type === type);
  }

  getUnresolvedBottlenecks(): Bottleneck[] {
    return this.props.bottlenecks.filter((b) => !b.isResolved);
  }

  getRecommendationsByPriority(priority: string): Recommendation[] {
    return this.props.recommendations.filter((r) => r.priority === priority);
  }

  getDurationMs(): number | null {
    if (!this.props.startedAt || !this.props.completedAt) return null;
    return this.props.completedAt.getTime() - this.props.startedAt.getTime();
  }

  isRunning(): boolean {
    return this.props.status === RunStatus.RUNNING;
  }

  isCompleted(): boolean {
    return this.props.status === RunStatus.COMPLETED;
  }

  isFailed(): boolean {
    return this.props.status === RunStatus.FAILED;
  }

  toPersistence(): TestRunProps {
    return { ...this.props };
  }

  toJSON(): TestRunProps & { durationMs: number | null } {
    return {
      ...this.props,
      durationMs: this.getDurationMs(),
    };
  }
}
