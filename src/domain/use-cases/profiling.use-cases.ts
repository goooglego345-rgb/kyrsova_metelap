import {
  ProfilingSession,
  ProfilingArtifacts,
} from '../entities/profiling-session.entity.js';
import {
  ProfilingSessionRepositoryPort,
  ProfilingSessionFilter,
} from '../repositories/profiling-session.repository.js';
import { TestRunRepositoryPort } from '../repositories/test-run.repository.js';
import { DomainEvent } from '../events/domain-events.js';

export interface StartProfilingInput {
  runId: string;
  type: ProfilingSession['type'];
  tool: ProfilingSession['tool'];
  config?: Record<string, unknown>;
}

export interface CompleteProfilingInput {
  sessionId: string;
  artifacts: ProfilingArtifacts;
}

export interface ProfilingUseCases {
  startProfiling(
    input: StartProfilingInput,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }>;
  getSession(id: string): Promise<ProfilingSession | null>;
  getSessionsByRun(
    runId: string,
    filter?: ProfilingSessionFilter,
  ): Promise<ProfilingSession[]>;
  completeProfiling(
    input: CompleteProfilingInput,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }>;
  failProfiling(
    sessionId: string,
    error: string,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }>;
  cancelProfiling(
    sessionId: string,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }>;
  getRunningSessions(runId: string): Promise<ProfilingSession[]>;
}

export class ProfilingUseCasesImpl implements ProfilingUseCases {
  constructor(
    private readonly profilingRepo: ProfilingSessionRepositoryPort,
    private readonly testRunRepo: TestRunRepositoryPort,
  ) {}

  async startProfiling(
    input: StartProfilingInput,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }> {
    const run = await this.testRunRepo.findById(input.runId);
    if (!run) {
      throw new Error(`Test run not found: ${input.runId}`);
    }

    const session = ProfilingSession.create({
      runId: input.runId,
      type: input.type,
      tool: input.tool,
      config: input.config,
    });

    const saved = await this.profilingRepo.save(session);

    const events: DomainEvent[] = [];

    return { session: saved, events };
  }

  async getSession(id: string): Promise<ProfilingSession | null> {
    return this.profilingRepo.findById(id);
  }

  async getSessionsByRun(
    runId: string,
    filter?: ProfilingSessionFilter,
  ): Promise<ProfilingSession[]> {
    return this.profilingRepo.findByRunId(runId, filter);
  }

  async completeProfiling(
    input: CompleteProfilingInput,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }> {
    const session = await this.profilingRepo.findById(input.sessionId);
    if (!session) {
      throw new Error(`Profiling session not found: ${input.sessionId}`);
    }

    session.complete(input.artifacts);
    const saved = await this.profilingRepo.save(session);

    const events: DomainEvent[] = [];

    return { session: saved, events };
  }

  async failProfiling(
    sessionId: string,
    error: string,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }> {
    const session = await this.profilingRepo.findById(sessionId);
    if (!session) {
      throw new Error(`Profiling session not found: ${sessionId}`);
    }

    session.fail(error);
    const saved = await this.profilingRepo.save(session);

    const events: DomainEvent[] = [];

    return { session: saved, events };
  }

  async cancelProfiling(
    sessionId: string,
  ): Promise<{ session: ProfilingSession; events: DomainEvent[] }> {
    const session = await this.profilingRepo.findById(sessionId);
    if (!session) {
      throw new Error(`Profiling session not found: ${sessionId}`);
    }

    session.cancel();
    const saved = await this.profilingRepo.save(session);

    const events: DomainEvent[] = [];

    return { session: saved, events };
  }

  async getRunningSessions(runId: string): Promise<ProfilingSession[]> {
    return this.profilingRepo.findRunningByRun(runId);
  }
}
