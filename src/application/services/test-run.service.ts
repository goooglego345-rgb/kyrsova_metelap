import { Inject, Injectable } from '@nestjs/common';
import {
  TestRunUseCases,
  StartTestRunInput,
  CompleteTestRunInput,
  TestRunFilter,
} from '../../domain/use-cases/test-run.use-cases.js';
import type { TestRunRepositoryPort } from '../../domain/repositories/test-run.repository.js';
import type { LoadScenarioRepositoryPort } from '../../domain/repositories/load-scenario.repository.js';
import { TestRun } from '../../domain/entities/test-run.entity.js';
import { TestRunSummary } from '../../domain/entities/test-run.entity.js';
import {
  TEST_RUN_REPOSITORY,
  LOAD_SCENARIO_REPOSITORY,
} from '../../infrastructure/database/database.module.js';

@Injectable()
export class TestRunService implements TestRunUseCases {
  constructor(
    @Inject(TEST_RUN_REPOSITORY)
    private readonly testRunRepo: TestRunRepositoryPort,
    @Inject(LOAD_SCENARIO_REPOSITORY)
    private readonly scenarioRepo: LoadScenarioRepositoryPort,
  ) {}

  async startTestRun(
    input: StartTestRunInput,
  ): Promise<{ run: TestRun; events: any[] }> {
    const scenario = await this.scenarioRepo.findById(input.scenarioId);
    if (!scenario) {
      throw new Error(`Scenario not found: ${input.scenarioId}`);
    }

    if (!scenario.canRun()) {
      throw new Error(
        'Scenario cannot be run (invalid configuration or not in PENDING status)',
      );
    }

    const { TestRun } =
      await import('../../domain/entities/test-run.entity.js');
    const configSnapshot = scenario.toPersistence() as unknown as Record<
      string,
      unknown
    >;
    const run = TestRun.create(input.scenarioId, configSnapshot);
    run.start();
    scenario.startRun();

    const savedRun = await this.testRunRepo.save(run);
    await this.scenarioRepo.save(scenario);

    return { run: savedRun, events: [] };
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
  ): Promise<{ run: TestRun; events: any[] }> {
    const run = await this.testRunRepo.findById(input.runId);
    if (!run) {
      throw new Error(`Test run not found: ${input.runId}`);
    }

    run.complete(input.summary);
    const savedRun = await this.testRunRepo.save(run);

    const scenario = await this.scenarioRepo.findById(run.scenarioId);
    if (scenario) {
      scenario.completeRun();
      await this.scenarioRepo.save(scenario);
    }

    return { run: savedRun, events: [] };
  }

  async failTestRun(
    runId: string,
    error?: Error,
  ): Promise<{ run: TestRun; events: any[] }> {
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

    return { run: savedRun, events: [] };
  }

  async cancelTestRun(runId: string): Promise<{ run: TestRun; events: any[] }> {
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

    return { run: savedRun, events: [] };
  }

  async getLatestRun(scenarioId: string): Promise<TestRun | null> {
    const runs = await this.testRunRepo.findLatestByScenario(scenarioId, 1);
    return runs[0] ?? null;
  }

  async getRunningRuns(): Promise<TestRun[]> {
    return this.testRunRepo.findRunning();
  }
}
