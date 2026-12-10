export interface ProfilingArtifacts {
  flamegraph?: string;
  report?: string;
  raw?: string;
  cpuProfile?: string;
  heapSnapshot?: string;
  timeline?: string;
  // Allow additional custom properties
  [key: string]: string | undefined;
}

export interface ProfilingSessionProps {
  id: string;
  runId: string;
  type: 'cpu' | 'heap' | 'event-loop' | 'custom' | 'wall';
  tool: 'clinic' | '0x' | 'node-inspect' | 'v8-profiler' | 'custom';
  startedAt: Date;
  endedAt?: Date;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  artifacts?: ProfilingArtifacts;
  config?: Record<string, unknown>;
  error?: string;
}

export class ProfilingSession {
  private readonly props: ProfilingSessionProps;

  private constructor(props: ProfilingSessionProps) {
    this.props = props;
  }

  static create(
    props: Omit<ProfilingSessionProps, 'id' | 'startedAt' | 'status'>,
  ): ProfilingSession {
    return new ProfilingSession({
      ...props,
      id: crypto.randomUUID(),
      startedAt: new Date(),
      status: 'RUNNING',
    });
  }

  static fromPersistence(props: ProfilingSessionProps): ProfilingSession {
    return new ProfilingSession(props);
  }

  // Getters
  get id(): string {
    return this.props.id;
  }
  get runId(): string {
    return this.props.runId;
  }
  get type(): ProfilingSessionProps['type'] {
    return this.props.type;
  }
  get tool(): ProfilingSessionProps['tool'] {
    return this.props.tool;
  }
  get startedAt(): Date {
    return this.props.startedAt;
  }
  get endedAt(): Date | undefined {
    return this.props.endedAt;
  }
  get status(): ProfilingSessionProps['status'] {
    return this.props.status;
  }
  get artifacts(): ProfilingArtifacts | undefined {
    return this.props.artifacts;
  }
  get config(): Record<string, unknown> | undefined {
    return this.props.config;
  }
  get error(): string | undefined {
    return this.props.error;
  }

  // Business logic
  complete(artifacts?: ProfilingArtifacts): void {
    this.props.status = 'COMPLETED';
    this.props.endedAt = new Date();
    this.props.artifacts = artifacts;
  }

  fail(error: string): void {
    this.props.status = 'FAILED';
    this.props.endedAt = new Date();
    this.props.error = error;
  }

  cancel(): void {
    this.props.status = 'CANCELLED';
    this.props.endedAt = new Date();
  }

  getDurationMs(): number | null {
    if (!this.props.endedAt) return null;
    return this.props.endedAt.getTime() - this.props.startedAt.getTime();
  }

  hasArtifacts(): boolean {
    return (
      !!this.props.artifacts && Object.keys(this.props.artifacts).length > 0
    );
  }

  toPersistence(): ProfilingSessionProps {
    return { ...this.props };
  }

  toJSON(): ProfilingSessionProps & { durationMs: number | null } {
    return {
      ...this.props,
      durationMs: this.getDurationMs(),
    };
  }
}
