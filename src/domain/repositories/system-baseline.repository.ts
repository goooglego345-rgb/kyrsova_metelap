import { SystemBaseline } from '../entities/system-baseline.entity.js';

export interface SystemBaselineFilter {
  environment?: 'development' | 'staging' | 'production';
  isActive?: boolean;
  name?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export interface SystemBaselineRepositoryPort {
  save(baseline: SystemBaseline): Promise<SystemBaseline>;
  findById(id: string): Promise<SystemBaseline | null>;
  findByName(name: string): Promise<SystemBaseline | null>;
  findAll(filter?: SystemBaselineFilter): Promise<SystemBaseline[]>;
  findActiveByEnvironment(environment: string): Promise<SystemBaseline | null>;
  delete(id: string): Promise<void>;
  count(filter?: SystemBaselineFilter): Promise<number>;
}
