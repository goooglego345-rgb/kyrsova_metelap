import { RecommendationPriority } from '../value-objects/index.js';

export interface RecommendationMetrics {
  metric: string;
  before: number;
  after?: number;
  unit: string;
  improvement?: number; // percentage
}

export interface RecommendationProps {
  id: string;
  runId: string;
  priority: RecommendationPriority;
  category: string;
  title: string;
  description: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
  codeRef?: string;
  beforeMetric?: RecommendationMetrics;
  afterMetric?: RecommendationMetrics;
  status: 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'VERIFIED';
  createdAt: Date;
  updatedAt: Date;
}

export class Recommendation {
  private readonly props: RecommendationProps;

  private constructor(props: RecommendationProps) {
    this.props = props;
  }

  static create(
    props: Omit<
      RecommendationProps,
      'id' | 'createdAt' | 'updatedAt' | 'status'
    >,
  ): Recommendation {
    const now = new Date();
    return new Recommendation({
      ...props,
      id: crypto.randomUUID(),
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: RecommendationProps): Recommendation {
    return new Recommendation(props);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }
  get runId(): string {
    return this.props.runId;
  }
  get priority(): RecommendationPriority {
    return this.props.priority;
  }
  get category(): string {
    return this.props.category;
  }
  get title(): string {
    return this.props.title;
  }
  get description(): string {
    return this.props.description;
  }
  get impact(): string {
    return this.props.impact;
  }
  get effort(): 'low' | 'medium' | 'high' {
    return this.props.effort;
  }
  get codeRef(): string | undefined {
    return this.props.codeRef;
  }
  get beforeMetric(): RecommendationMetrics | undefined {
    return this.props.beforeMetric;
  }
  get afterMetric(): RecommendationMetrics | undefined {
    return this.props.afterMetric;
  }
  get status(): 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'VERIFIED' {
    return this.props.status;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // Business logic
  startImplementation(): void {
    this.props.status = 'IN_PROGRESS';
    this.props.updatedAt = new Date();
  }

  completeImplementation(afterMetric?: RecommendationMetrics): void {
    this.props.status = 'DONE';
    if (afterMetric) {
      this.props.afterMetric = afterMetric;
      if (this.props.beforeMetric) {
        this.props.afterMetric.improvement = this.calculateImprovement(
          this.props.beforeMetric.before,
          afterMetric.after ?? 0,
        );
      }
    }
    this.props.updatedAt = new Date();
  }

  verify(): void {
    this.props.status = 'VERIFIED';
    this.props.updatedAt = new Date();
  }

  private calculateImprovement(before: number, after: number): number {
    if (before === 0) return 0;
    return ((before - after) / before) * 100;
  }

  getEffortScore(): number {
    const scores = { low: 1, medium: 2, high: 3 };
    return scores[this.props.effort];
  }

  getPriorityScore(): number {
    const scores = {
      [RecommendationPriority.CRITICAL]: 4,
      [RecommendationPriority.HIGH]: 3,
      [RecommendationPriority.MEDIUM]: 2,
      [RecommendationPriority.LOW]: 1,
    };
    return scores[this.props.priority];
  }

  getROI(): number {
    return this.getPriorityScore() / this.getEffortScore();
  }

  toPersistence(): RecommendationProps {
    return { ...this.props };
  }

  toJSON(): RecommendationProps {
    return { ...this.props };
  }
}
