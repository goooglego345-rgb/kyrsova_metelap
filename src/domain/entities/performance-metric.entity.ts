import { MetricType } from '../value-objects/index.js';

export interface MetricLabels {
  endpoint?: string;
  method?: string;
  percentile?: string | number;
  scenarioId?: string;
  runId?: string;
  [key: string]: unknown;
}

export interface PerformanceMetricProps {
  id: string;
  runId: string;
  type: MetricType;
  timestamp: Date;
  value: number;
  labels?: MetricLabels;
  metadata?: Record<string, unknown>;
}

export class PerformanceMetric {
  private readonly props: PerformanceMetricProps;

  private constructor(props: PerformanceMetricProps) {
    this.props = props;
  }

  static create(props: Omit<PerformanceMetricProps, 'id'>): PerformanceMetric {
    return new PerformanceMetric({
      ...props,
      id: crypto.randomUUID(),
    });
  }

  static fromPersistence(props: PerformanceMetricProps): PerformanceMetric {
    return new PerformanceMetric(props);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }
  get runId(): string {
    return this.props.runId;
  }
  get type(): MetricType {
    return this.props.type;
  }
  get timestamp(): Date {
    return this.props.timestamp;
  }
  get value(): number {
    return this.props.value;
  }
  get labels(): MetricLabels | undefined {
    return this.props.labels;
  }
  get metadata(): Record<string, unknown> | undefined {
    return this.props.metadata;
  }

  // Business logic
  getEndpoint(): string | undefined {
    return this.props.labels?.endpoint;
  }

  getPercentile(): string | number | undefined {
    return this.props.labels?.percentile;
  }

  matchesFilter(filter: {
    type?: MetricType;
    endpoint?: string;
    percentile?: string | number;
    since?: Date;
    until?: Date;
  }): boolean {
    if (filter.type && this.props.type !== filter.type) return false;
    if (filter.endpoint && this.props.labels?.endpoint !== filter.endpoint)
      return false;
    if (
      filter.percentile &&
      this.props.labels?.percentile !== filter.percentile
    )
      return false;
    if (filter.since && this.props.timestamp < filter.since) return false;
    if (filter.until && this.props.timestamp > filter.until) return false;
    return true;
  }

  toPersistence(): PerformanceMetricProps {
    return { ...this.props };
  }

  toJSON(): PerformanceMetricProps {
    return { ...this.props };
  }
}
