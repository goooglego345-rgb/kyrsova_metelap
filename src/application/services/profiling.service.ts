import { Inject, Injectable } from '@nestjs/common';
import {
  ProfilingUseCases,
  StartProfilingInput,
  CompleteProfilingInput,
} from '../../domain/use-cases/profiling.use-cases.js';
import type {
  ProfilingSessionRepositoryPort,
  ProfilingSessionFilter,
} from '../../domain/repositories/profiling-session.repository.js';
import type { TestRunRepositoryPort } from '../../domain/repositories/test-run.repository.js';
import { ProfilingSession } from '../../domain/entities/profiling-session.entity.js';
import {
  PROFILING_SESSION_REPOSITORY,
  TEST_RUN_REPOSITORY,
} from '../../infrastructure/database/database.module.js';

@Injectable()
export class ProfilingService implements ProfilingUseCases {
  constructor(
    @Inject(PROFILING_SESSION_REPOSITORY)
    private readonly profilingRepo: ProfilingSessionRepositoryPort,
    @Inject(TEST_RUN_REPOSITORY)
    private readonly testRunRepo: TestRunRepositoryPort,
  ) {}

  async startProfiling(
    input: StartProfilingInput,
  ): Promise<{ session: ProfilingSession; events: any[] }> {
    const run = await this.testRunRepo.findById(input.runId);
    if (!run) {
      throw new Error(`Test run not found: ${input.runId}`);
    }

    const { ProfilingSession } =
      await import('../../domain/entities/profiling-session.entity.js');
    const session = ProfilingSession.create({
      runId: input.runId,
      type: input.type,
      tool: input.tool,
      config: input.config,
    });

    const saved = await this.profilingRepo.save(session);
    return { session: saved, events: [] };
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
  ): Promise<{ session: ProfilingSession; events: any[] }> {
    const session = await this.profilingRepo.findById(input.sessionId);
    if (!session) {
      throw new Error(`Profiling session not found: ${input.sessionId}`);
    }

    session.complete(input.artifacts);
    const saved = await this.profilingRepo.save(session);
    return { session: saved, events: [] };
  }

  async failProfiling(
    sessionId: string,
    error: string,
  ): Promise<{ session: ProfilingSession; events: any[] }> {
    const session = await this.profilingRepo.findById(sessionId);
    if (!session) {
      throw new Error(`Profiling session not found: ${sessionId}`);
    }

    session.fail(error);
    const saved = await this.profilingRepo.save(session);
    return { session: saved, events: [] };
  }

  async cancelProfiling(
    sessionId: string,
  ): Promise<{ session: ProfilingSession; events: any[] }> {
    const session = await this.profilingRepo.findById(sessionId);
    if (!session) {
      throw new Error(`Profiling session not found: ${sessionId}`);
    }

    session.cancel();
    const saved = await this.profilingRepo.save(session);
    return { session: saved, events: [] };
  }

  async getRunningSessions(runId: string): Promise<ProfilingSession[]> {
    return this.profilingRepo.findRunningByRun(runId);
  }
}
