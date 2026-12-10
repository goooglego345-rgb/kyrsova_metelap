import { TestRun } from '../entities/test-run.entity.js';
import { LoadScenario } from '../entities/load-scenario.entity.js';
import {
  TestRunRepositoryPort,
  TestRunFilter,
} from '../repositories/test-run.repository.js';
import { LoadScenarioRepositoryPort } from '../repositories/load-scenario.repository.js';
import { RunStatus } from '../value-objects/index.js';
import { DomainEvent } from '../events/domain-events.js';
import { TestRunSummary } from '../entities/test-run.entity.js';

export type { TestRunFilter };

export interface StartTestRunInput {
  scenarioId: string;
}

export interface CompleteTestRunInput {
  runId: string;
  summary: TestRunSummary;
}

export interface TestRunUseCases {
  startTestRun(
    input: StartTestRunInput,
  ): Promise<{ run: TestRun; events: DomainEvent[] }>;
  getTestRun(id: string): Promise<TestRun | null>;
  listTestRuns(filter?: TestRunFilter): Promise<TestRun[]>;
  getTestRunsByScenario(
    scenarioId: string,
    filter?: TestRunFilter,
  ): Promise<TestRun[]>;
  completeTestRun(
    input: CompleteTestRunInput,
  ): Promise<{ run: TestRun; events: DomainEvent[] }>;
  failTestRun(
    runId: string,
    error?: Error,
  ): Promise<{ run: TestRun; events: DomainEvent[] }>;
  cancelTestRun(
    runId: string,
  ): Promise<{ run: TestRun; events: DomainEvent[] }>;
  getLatestRun(scenarioId: string): Promise<TestRun | null>;
  getRunningRuns(): Promise<TestRun[]>;
}

export class TestRunUseCasesImpl implements TestRunUseCases {
  constructor(
    private readonly testRunRepo: TestRunRepositoryPort,
    private readonly scenarioRepo: LoadScenarioRepositoryPort,
  ) {}

  async startTestRun(
    input: StartTestRunInput,
  ): Promise<{ run: TestRun; events: DomainEvent[] }> {
    const scenario = await this.scenarioRepo.findById(input.scenarioId);
    if (!scenario) {
      throw new Error(`Scenario not found: ${input.scenarioId}`);
    }

    if (!scenario.canRun()) {
      throw new Error(
        'Scenario cannot be run (invalid configuration or not in PENDING status)',
      );
    }

    const configSnapshot = scenario.toPersistence() as unknown as Record<
      string,
      unknown
    >;
    const run = TestRun.create(input.scenarioId, configSnapshot);
    run.start();
    scenario.startRun();

    const savedRun = await this.testRunRepo.save(run);
    await this.scenarioRepo.save(scenario);

    const events: DomainEvent[] = [];

    return { run: savedRun, events };
  }

  async getTestRun(id: string): Promise<TestRun | null> {
    return this.testRunRepo.findById(id);
  }

  async listTestRuns(filter?: TestRunFilter): Promise<TestRun[]> {
    return this.testRunRepo.findAll(filter);
  }

  async getTestRunsByScenario(
    scenarioId: string,
    filter?: TestRunFilter,
  ): Promise<TestRun[]> {
    return this.testRunRepo.findByScenarioId(scenarioId, filter);
  }

  async completeTestRun(
    input: CompleteTestRunInput,
  ): Promise<{ run: TestRun; events: DomainEvent[] }> {
    const run = await this.testRunRepo.findById(input.runId);
    if (!run) {
      throw new Error(`Test run not found: ${input.runId}`);
    }

    run.complete(input.summary);
    const savedRun = await this.testRunRepo.save(run);

    // Update scenario status
    const scenario = await this.scenarioRepo.findById(run.scenarioId);
    if (scenario) {
      scenario.completeRun();
      await this.scenarioRepo.save(scenario);
    }

    const events: DomainEvent[] = [];

    return { run: savedRun, events };
  }

  async failTestRun(
    runId: string,
    error?: Error,
  ): Promise<{ run: TestRun; events: DomainEvent[] }> {
    const run = await this.testRunRepo.findById(runId);
    if (!run) {
      throw new Error(`Test run not found: ${runId}`);
    }

    run.fail(error);
    const savedRun = await this.testRunRepo.save(run);

    const scenario = await this.scenarioRepo.findById(run.scenarioId);
    if (scenario) {
      scenario.failRun();
      await this.scenarioRepo.save(scenario);
    }

    const events: DomainEvent[] = [];

    return { run: savedRun, events };
  }

  async cancelTestRun(
    runId: string,
  ): Promise<{ run: TestRun; events: DomainEvent[] }> {
    const run = await this.testRunRepo.findById(runId);
    if (!run) {
      throw new Error(`Test run not found: ${runId}`);
    }

    run.cancel();
    const savedRun = await this.testRunRepo.save(run);

    const scenario = await this.scenarioRepo.findById(run.scenarioId);
    if (scenario) {
      scenario.cancelRun();
      await this.scenarioRepo.save(scenario);
    }

    const events: DomainEvent[] = [];

    return { run: savedRun, events };
  }

  async getLatestRun(scenarioId: string): Promise<TestRun | null> {
    const runs = await this.testRunRepo.findLatestByScenario(scenarioId, 1);
    return runs[0] ?? null;
  }

  async getRunningRuns(): Promise<TestRun[]> {
    return this.testRunRepo.findRunning();
  }
}
