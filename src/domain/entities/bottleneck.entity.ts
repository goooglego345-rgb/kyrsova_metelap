import {
  BottleneckType,
  RecommendationPriority,
} from '../value-objects/index.js';

export interface BottleneckEvidence {
  metric: string;
  value: number;
  threshold: number;
  unit: string;
  window: string;
  samples?: number;
  trend?: 'increasing' | 'decreasing' | 'stable';
}

export interface BottleneckProps {
  id: string;
  runId: string;
  type: BottleneckType;
  severity: RecommendationPriority;
  title: string;
  description: string;
  location?: string;
  evidence?: BottleneckEvidence;
  detectedAt: Date;
  resolvedAt?: Date;
  isResolved: boolean;
}

export class Bottleneck {
  private readonly props: BottleneckProps;

  private constructor(props: BottleneckProps) {
    this.props = props;
  }

  static create(
    props: Omit<BottleneckProps, 'id' | 'detectedAt' | 'isResolved'>,
  ): Bottleneck {
    return new Bottleneck({
      ...props,
      id: crypto.randomUUID(),
      detectedAt: new Date(),
      isResolved: false,
    });
  }

  static fromPersistence(props: BottleneckProps): Bottleneck {
    return new Bottleneck(props);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }
  get runId(): string {
    return this.props.runId;
  }
  get type(): BottleneckType {
    return this.props.type;
  }
  get severity(): RecommendationPriority {
    return this.props.severity;
  }
  get title(): string {
    return this.props.title;
  }
  get description(): string {
    return this.props.description;
  }
  get location(): string | undefined {
    return this.props.location;
  }
  get evidence(): BottleneckEvidence | undefined {
    return this.props.evidence;
  }
  get detectedAt(): Date {
    return this.props.detectedAt;
  }
  get resolvedAt(): Date | undefined {
    return this.props.resolvedAt;
  }
  get isResolved(): boolean {
    return this.props.isResolved;
  }

  // Business logic
  resolve(): void {
    this.props.isResolved = true;
    this.props.resolvedAt = new Date();
  }

  reopen(): void {
    this.props.isResolved = false;
    this.props.resolvedAt = undefined;
  }

  updateEvidence(evidence: BottleneckEvidence): void {
    this.props.evidence = evidence;
  }

  getSeverityScore(): number {
    const scores = {
      [RecommendationPriority.CRITICAL]: 100,
      [RecommendationPriority.HIGH]: 75,
      [RecommendationPriority.MEDIUM]: 50,
      [RecommendationPriority.LOW]: 25,
    };
    return scores[this.props.severity];
  }

  toPersistence(): BottleneckProps {
    return { ...this.props };
  }

  toJSON(): BottleneckProps {
    return { ...this.props };
  }
}
