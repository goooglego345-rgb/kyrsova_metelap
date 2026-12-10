export interface ComparisonResult {
  metric: string;
  baseline: number;
  comparison: number;
  delta: number;
  deltaPercent: number;
  improved: boolean; // true if comparison is better (lower for response time/error, higher for throughput)
}

export interface TestComparisonProps {
  id: string;
  name: string;
  baselineRunId: string;
  compareRunId: string;
  results: ComparisonResult[];
  createdAt: Date;
}

export class TestComparison {
  private readonly props: TestComparisonProps;

  private constructor(props: TestComparisonProps) {
    this.props = props;
  }

  static create(
    name: string,
    baselineRunId: string,
    compareRunId: string,
    results: ComparisonResult[],
  ): TestComparison {
    return new TestComparison({
      id: crypto.randomUUID(),
      name,
      baselineRunId,
      compareRunId,
      results,
      createdAt: new Date(),
    });
  }

  static fromPersistence(props: TestComparisonProps): TestComparison {
    return new TestComparison(props);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get baselineRunId(): string {
    return this.props.baselineRunId;
  }
  get compareRunId(): string {
    return this.props.compareRunId;
  }
  get results(): ComparisonResult[] {
    return [...this.props.results];
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }

  // Business logic
  getImprovedMetrics(): ComparisonResult[] {
    return this.props.results.filter((r) => r.improved);
  }

  getDegradedMetrics(): ComparisonResult[] {
    return this.props.results.filter((r) => !r.improved);
  }

  getOverallScore(): number {
    if (this.props.results.length === 0) return 0;
    const improved = this.getImprovedMetrics().length;
    return (improved / this.props.results.length) * 100;
  }

  getSummary(): {
    improved: number;
    degraded: number;
    total: number;
    score: number;
  } {
    return {
      improved: this.getImprovedMetrics().length,
      degraded: this.getDegradedMetrics().length,
      total: this.props.results.length,
      score: this.getOverallScore(),
    };
  }

  toPersistence(): TestComparisonProps {
    return { ...this.props };
  }

  toJSON(): TestComparisonProps & {
    summary: ReturnType<TestComparison['getSummary']>;
  } {
    return {
      ...this.props,
      summary: this.getSummary(),
    };
  }
}
