export interface BaselineMetrics {
  responseTime: {
    avg: number;
    p50: number;
    p95: number;
    p99: number;
  };
  throughput: number;
  errorRate: number;
  cpuUsage: {
    avg: number;
    max: number;
  };
  memoryUsage: {
    avg: number;
    max: number;
  };
  [key: string]: unknown;
}

export interface SystemBaselineProps {
  id: string;
  name: string;
  description?: string;
  environment: 'development' | 'staging' | 'production';
  metrics: BaselineMetrics;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export class SystemBaseline {
  private readonly props: SystemBaselineProps;

  private constructor(props: SystemBaselineProps) {
    this.props = props;
  }

  static create(
    props: Omit<
      SystemBaselineProps,
      'id' | 'createdAt' | 'updatedAt' | 'isActive'
    >,
  ): SystemBaseline {
    const now = new Date();
    return new SystemBaseline({
      ...props,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      isActive: true,
    });
  }

  static fromPersistence(props: SystemBaselineProps): SystemBaseline {
    return new SystemBaseline(props);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get description(): string | undefined {
    return this.props.description;
  }
  get environment(): SystemBaselineProps['environment'] {
    return this.props.environment;
  }
  get metrics(): BaselineMetrics {
    return this.props.metrics;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
  get isActive(): boolean {
    return this.props.isActive;
  }

  // Business logic
  updateMetrics(metrics: BaselineMetrics): void {
    this.props.metrics = metrics;
    this.props.updatedAt = new Date();
  }

  activate(): void {
    this.props.isActive = true;
    this.props.updatedAt = new Date();
  }

  deactivate(): void {
    this.props.isActive = false;
    this.props.updatedAt = new Date();
  }

  compareWith(
    currentMetrics: BaselineMetrics,
  ): Record<
    string,
    { baseline: number; current: number; delta: number; deltaPercent: number }
  > {
    const result: Record<
      string,
      { baseline: number; current: number; delta: number; deltaPercent: number }
    > = {};

    const compare = (baseline: number, current: number, key: string) => {
      const delta = current - baseline;
      const deltaPercent = baseline !== 0 ? (delta / baseline) * 100 : 0;
      result[key] = { baseline, current, delta, deltaPercent };
    };

    compare(
      this.props.metrics.responseTime.avg,
      currentMetrics.responseTime.avg,
      'responseTime.avg',
    );
    compare(
      this.props.metrics.responseTime.p95,
      currentMetrics.responseTime.p95,
      'responseTime.p95',
    );
    compare(
      this.props.metrics.responseTime.p99,
      currentMetrics.responseTime.p99,
      'responseTime.p99',
    );
    compare(
      this.props.metrics.throughput,
      currentMetrics.throughput,
      'throughput',
    );
    compare(
      this.props.metrics.errorRate,
      currentMetrics.errorRate,
      'errorRate',
    );
    compare(
      this.props.metrics.cpuUsage.avg,
      currentMetrics.cpuUsage.avg,
      'cpuUsage.avg',
    );
    compare(
      this.props.metrics.memoryUsage.avg,
      currentMetrics.memoryUsage.avg,
      'memoryUsage.avg',
    );

    return result;
  }

  toPersistence(): SystemBaselineProps {
    return { ...this.props };
  }

  toJSON(): SystemBaselineProps {
    return { ...this.props };
  }
}
