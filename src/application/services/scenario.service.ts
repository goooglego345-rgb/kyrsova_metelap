import { Inject, Injectable } from '@nestjs/common';
import {
  ScenarioUseCases,
  CreateScenarioInput,
  UpdateScenarioInput,
  LoadScenarioFilter,
} from '../../domain/use-cases/scenario.use-cases.js';
import type { LoadScenarioRepositoryPort } from '../../domain/repositories/load-scenario.repository.js';
import { LoadScenario } from '../../domain/entities/load-scenario.entity.js';
import { LOAD_SCENARIO_REPOSITORY } from '../../infrastructure/database/database.module.js';

@Injectable()
export class ScenarioService implements ScenarioUseCases {
  constructor(
    @Inject(LOAD_SCENARIO_REPOSITORY)
    private readonly scenarioRepo: LoadScenarioRepositoryPort,
  ) {}

  async createScenario(
    input: CreateScenarioInput,
  ): Promise<{ scenario: LoadScenario; events: any[] }> {
    const scenario = LoadScenario.create({
      ...input,
      tags: input.tags ?? [],
      rampUpSeconds: input.rampUpSeconds ?? 0,
      rampDownSeconds: input.rampDownSeconds ?? 0,
    });
    const validation = scenario.validateEndpoints();
    if (!validation.valid) {
      throw new Error(`Invalid scenario: ${validation.errors.join(', ')}`);
    }
    const saved = await this.scenarioRepo.save(scenario);
    return { scenario: saved, events: [] };
  }

  async getScenario(id: string): Promise<LoadScenario | null> {
    return this.scenarioRepo.findById(id);
  }

  async listScenarios(filter?: LoadScenarioFilter): Promise<LoadScenario[]> {
    return this.scenarioRepo.findAll(filter);
  }

  async updateScenario(
    id: string,
    input: UpdateScenarioInput,
  ): Promise<{ scenario: LoadScenario; events: any[] }> {
    const scenario = await this.scenarioRepo.findById(id);
    if (!scenario) {
      throw new Error(`Scenario not found: ${id}`);
    }

    scenario.updateConfiguration(input);
    if (input.tags) {
      scenario.setTags(input.tags);
    }

    const validation = scenario.validateEndpoints();
    if (!validation.valid) {
      throw new Error(`Invalid scenario: ${validation.errors.join(', ')}`);
    }

    const saved = await this.scenarioRepo.save(scenario);
    return { scenario: saved, events: [] };
  }

  async deleteScenario(id: string): Promise<{ events: any[] }> {
    const scenario = await this.scenarioRepo.findById(id);
    if (!scenario) {
      throw new Error(`Scenario not found: ${id}`);
    }
    await this.scenarioRepo.delete(id);
    return { events: [] };
  }

  async validateScenario(
    id: string,
  ): Promise<{ valid: boolean; errors: string[] }> {
    const scenario = await this.scenarioRepo.findById(id);
    if (!scenario) {
      return { valid: false, errors: ['Scenario not found'] };
    }
    return scenario.validateEndpoints();
  }

  async duplicateScenario(
    id: string,
    newName: string,
  ): Promise<{ scenario: LoadScenario; events: any[] }> {
    const original = await this.scenarioRepo.findById(id);
    if (!original) {
      throw new Error(`Scenario not found: ${id}`);
    }

    const { LoadScenario } =
      await import('../../domain/entities/load-scenario.entity.js');
    const duplicated = LoadScenario.create({
      name: newName,
      description: original.description,
      type: original.type,
      virtualUsers: original.virtualUsers,
      durationSeconds: original.durationSeconds,
      rampUpSeconds: original.rampUpSeconds,
      rampDownSeconds: original.rampDownSeconds,
      dataVolumeConfig: original.dataVolumeConfig,
      endpoints: original.endpoints,
      assertions: original.assertions,
      tags: [...original.tags],
    });

    const saved = await this.scenarioRepo.save(duplicated);
    return { scenario: saved, events: [] };
  }
}
