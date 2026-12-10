import { LoadScenario } from '../entities/load-scenario.entity.js';
import {
  LoadScenarioRepositoryPort,
  LoadScenarioFilter,
} from '../repositories/load-scenario.repository.js';
import { LoadType } from '../value-objects/index.js';
import { DomainEvent } from '../events/domain-events.js';

export type { LoadScenarioFilter };

export interface CreateScenarioInput {
  name: string;
  description?: string;
  type: LoadType;
  virtualUsers: number;
  durationSeconds: number;
  rampUpSeconds?: number;
  rampDownSeconds?: number;
  dataVolumeConfig?: LoadScenario['dataVolumeConfig'];
  endpoints: LoadScenario['endpoints'];
  assertions?: LoadScenario['assertions'];
  tags?: string[];
}

export interface UpdateScenarioInput {
  name?: string;
  description?: string;
  virtualUsers?: number;
  durationSeconds?: number;
  rampUpSeconds?: number;
  rampDownSeconds?: number;
  dataVolumeConfig?: LoadScenario['dataVolumeConfig'];
  endpoints?: LoadScenario['endpoints'];
  assertions?: LoadScenario['assertions'];
  tags?: string[];
}

export interface ScenarioUseCases {
  createScenario(
    input: CreateScenarioInput,
  ): Promise<{ scenario: LoadScenario; events: DomainEvent[] }>;
  getScenario(id: string): Promise<LoadScenario | null>;
  listScenarios(filter?: LoadScenarioFilter): Promise<LoadScenario[]>;
  updateScenario(
    id: string,
    input: UpdateScenarioInput,
  ): Promise<{ scenario: LoadScenario; events: DomainEvent[] }>;
  deleteScenario(id: string): Promise<{ events: DomainEvent[] }>;
  validateScenario(id: string): Promise<{ valid: boolean; errors: string[] }>;
  duplicateScenario(
    id: string,
    newName: string,
  ): Promise<{ scenario: LoadScenario; events: DomainEvent[] }>;
}

export class ScenarioUseCasesImpl implements ScenarioUseCases {
  constructor(private readonly scenarioRepo: LoadScenarioRepositoryPort) {}

  async createScenario(
    input: CreateScenarioInput,
  ): Promise<{ scenario: LoadScenario; events: DomainEvent[] }> {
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

    // In a real implementation, events would be published to an event bus
    const events: DomainEvent[] = [];

    return { scenario: saved, events };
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
  ): Promise<{ scenario: LoadScenario; events: DomainEvent[] }> {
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
    const events: DomainEvent[] = [];

    return { scenario: saved, events };
  }

  async deleteScenario(id: string): Promise<{ events: DomainEvent[] }> {
    const scenario = await this.scenarioRepo.findById(id);
    if (!scenario) {
      throw new Error(`Scenario not found: ${id}`);
    }

    await this.scenarioRepo.delete(id);
    const events: DomainEvent[] = [];

    return { events };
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
  ): Promise<{ scenario: LoadScenario; events: DomainEvent[] }> {
    const original = await this.scenarioRepo.findById(id);
    if (!original) {
      throw new Error(`Scenario not found: ${id}`);
    }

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
    const events: DomainEvent[] = [];

    return { scenario: saved, events };
  }
}
