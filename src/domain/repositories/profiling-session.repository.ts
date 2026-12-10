import { ProfilingSession } from '../entities/profiling-session.entity.js';

export interface ProfilingSessionFilter {
  runId?: string;
  type?: ProfilingSessionProps['type'];
  tool?: ProfilingSessionProps['tool'];
  status?: ProfilingSessionProps['status'];
  startedAfter?: Date;
  startedBefore?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'startedAt' | 'endedAt';
  sortOrder?: 'asc' | 'desc';
}

type ProfilingSessionProps = {
  type: 'cpu' | 'heap' | 'event-loop' | 'custom' | 'wall';
  tool: 'clinic' | '0x' | 'node-inspect' | 'v8-profiler' | 'custom';
  status: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
};

export interface ProfilingSessionRepositoryPort {
  save(session: ProfilingSession): Promise<ProfilingSession>;
  findById(id: string): Promise<ProfilingSession | null>;
  findAll(filter?: ProfilingSessionFilter): Promise<ProfilingSession[]>;
  findByRunId(
    runId: string,
    filter?: ProfilingSessionFilter,
  ): Promise<ProfilingSession[]>;
  findLatestByRun(
    runId: string,
    type?: string,
  ): Promise<ProfilingSession | null>;
  findRunningByRun(runId: string): Promise<ProfilingSession[]>;

  delete(id: string): Promise<void>;
  deleteByRunId(runId: string): Promise<number>;
  count(filter?: ProfilingSessionFilter): Promise<number>;
}
