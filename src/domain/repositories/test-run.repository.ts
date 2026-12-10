import { TestRun } from '../entities/test-run.entity.js';
import { RunStatus } from '../value-objects/index.js';

export interface TestRunFilter {
  scenarioId?: string;
  status?: RunStatus;
  startedAfter?: Date;
  startedBefore?: Date;
  completedAfter?: Date;
  completedBefore?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'startedAt' | 'completedAt' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface TestRunRepositoryPort {
  save(run: TestRun): Promise<TestRun>;
  findById(id: string): Promise<TestRun | null>;
  findByScenarioId(
    scenarioId: string,
    filter?: TestRunFilter,
  ): Promise<TestRun[]>;
  findAll(filter?: TestRunFilter): Promise<TestRun[]>;
  findLatestByScenario(scenarioId: string, limit?: number): Promise<TestRun[]>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
  count(filter?: TestRunFilter): Promise<number>;

  // Specialized queries
  findRunning(): Promise<TestRun[]>;
  findCompletedSince(date: Date): Promise<TestRun[]>;
}
