import {
  LoadType,
  RunStatus,
  DataVolumeConfig,
  EndpointConfig,
  PerformanceAssertion,
} from '../value-objects/index.js';

export interface LoadScenarioProps {
  id: string;
  name: string;
  description?: string;
  type: LoadType;
  status: RunStatus;
  virtualUsers: number;
  durationSeconds: number;
  rampUpSeconds: number;
  rampDownSeconds: number;
  dataVolumeConfig?: DataVolumeConfig;
  endpoints: EndpointConfig[];
  assertions?: PerformanceAssertion[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export class LoadScenario {
  private readonly props: LoadScenarioProps;

  private constructor(props: LoadScenarioProps) {
    this.props = props;
  }

  static create(
    props: Omit<
      LoadScenarioProps,
      'id' | 'createdAt' | 'updatedAt' | 'status'
    > & { tags?: string[] },
  ): LoadScenario {
    const now = new Date();
    return new LoadScenario({
      ...props,
      tags: props.tags ?? [],
      id: crypto.randomUUID(),
      status: RunStatus.PENDING,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: LoadScenarioProps): LoadScenario {
    return new LoadScenario(props);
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
  get type(): LoadType {
    return this.props.type;
  }
  get status(): RunStatus {
    return this.props.status;
  }
  get virtualUsers(): number {
    return this.props.virtualUsers;
  }
  get durationSeconds(): number {
    return this.props.durationSeconds;
  }
  get rampUpSeconds(): number {
    return this.props.rampUpSeconds;
  }
  get rampDownSeconds(): number {
    return this.props.rampDownSeconds;
  }
  get dataVolumeConfig(): DataVolumeConfig | undefined {
    return this.props.dataVolumeConfig;
  }
  get endpoints(): EndpointConfig[] {
    return [...this.props.endpoints];
  }
  get assertions(): PerformanceAssertion[] | undefined {
    return this.props.assertions;
  }
  get tags(): string[] {
    return [...this.props.tags];
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // Business logic methods
  updateName(name: string): void {
    this.props.name = name;
    this.props.updatedAt = new Date();
  }

  updateDescription(description: string): void {
    this.props.description = description;
    this.props.updatedAt = new Date();
  }

  updateConfiguration(
    config: Partial<
      Pick<
        LoadScenarioProps,
        | 'virtualUsers'
        | 'durationSeconds'
        | 'rampUpSeconds'
        | 'rampDownSeconds'
        | 'dataVolumeConfig'
        | 'endpoints'
        | 'assertions'
      >
    >,
  ): void {
    Object.assign(this.props, config);
    this.props.updatedAt = new Date();
  }

  addTag(tag: string): void {
    if (!this.props.tags.includes(tag)) {
      this.props.tags.push(tag);
      this.props.updatedAt = new Date();
    }
  }

  removeTag(tag: string): void {
    const index = this.props.tags.indexOf(tag);
    if (index > -1) {
      this.props.tags.splice(index, 1);
      this.props.updatedAt = new Date();
    }
  }

  setTags(tags: string[]): void {
    this.props.tags = tags;
    this.props.updatedAt = new Date();
  }

  canRun(): boolean {
    return (
      this.props.status === RunStatus.PENDING && this.props.endpoints.length > 0
    );
  }

  startRun(): void {
    if (!this.canRun()) {
      throw new Error('Scenario cannot be started');
    }
    this.props.status = RunStatus.RUNNING;
    this.props.updatedAt = new Date();
  }

  completeRun(): void {
    this.props.status = RunStatus.COMPLETED;
    this.props.updatedAt = new Date();
  }

  failRun(): void {
    this.props.status = RunStatus.FAILED;
    this.props.updatedAt = new Date();
  }

  cancelRun(): void {
    this.props.status = RunStatus.CANCELLED;
    this.props.updatedAt = new Date();
  }

  validateEndpoints(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.props.endpoints.length === 0) {
      errors.push('At least one endpoint is required');
    }

    const totalWeight = this.props.endpoints.reduce(
      (sum, ep) => sum + ep.weight,
      0,
    );
    if (Math.abs(totalWeight - 100) > 0.01) {
      errors.push(`Endpoint weights must sum to 100, got ${totalWeight}`);
    }

    for (const endpoint of this.props.endpoints) {
      if (!endpoint.path || !endpoint.method) {
        errors.push('Each endpoint must have path and method');
      }
      if (endpoint.weight <= 0) {
        errors.push(`Endpoint ${endpoint.path} must have weight > 0`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  toPersistence(): LoadScenarioProps {
    return { ...this.props };
  }

  toJSON(): LoadScenarioProps {
    return { ...this.props };
  }
}
