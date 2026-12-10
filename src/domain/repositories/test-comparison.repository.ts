import { TestComparison } from '../entities/test-comparison.entity.js';

export interface TestComparisonFilter {
  baselineRunId?: string;
  compareRunId?: string;
  name?: string;
  createdAfter?: Date;
  createdBefore?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export interface TestComparisonRepositoryPort {
  save(comparison: TestComparison): Promise<TestComparison>;
  findById(id: string): Promise<TestComparison | null>;
  findAll(filter?: TestComparisonFilter): Promise<TestComparison[]>;
  findByBaselineRun(baselineRunId: string): Promise<TestComparison[]>;
  findByCompareRun(compareRunId: string): Promise<TestComparison[]>;
  delete(id: string): Promise<void>;
  count(filter?: TestComparisonFilter): Promise<number>;
}
