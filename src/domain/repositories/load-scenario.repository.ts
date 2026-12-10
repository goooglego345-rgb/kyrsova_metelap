import { LoadScenario } from '../entities/load-scenario.entity.js';
import { LoadType, RunStatus } from '../value-objects/index.js';

export interface LoadScenarioFilter {
  type?: LoadType;
  status?: RunStatus;
  tags?: string[];
  name?: string; // partial match
  createdAfter?: Date;
  createdBefore?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export interface LoadScenarioRepositoryPort {
  save(scenario: LoadScenario): Promise<LoadScenario>;
  findById(id: string): Promise<LoadScenario | null>;
  findAll(filter?: LoadScenarioFilter): Promise<LoadScenario[]>;
  findByIds(ids: string[]): Promise<LoadScenario[]>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
  count(filter?: LoadScenarioFilter): Promise<number>;
}
