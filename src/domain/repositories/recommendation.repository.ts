import { Recommendation } from '../entities/recommendation.entity.js';
import { RecommendationPriority } from '../value-objects/index.js';

export interface RecommendationFilter {
  runId?: string;
  priority?: RecommendationPriority;
  category?: string;
  status?: 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'VERIFIED';
  createdAfter?: Date;
  createdBefore?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'priority' | 'category';
  sortOrder?: 'asc' | 'desc';
}

export interface RecommendationRepositoryPort {
  save(recommendation: Recommendation): Promise<Recommendation>;
  saveMany(recommendations: Recommendation[]): Promise<Recommendation[]>;
  findById(id: string): Promise<Recommendation | null>;
  findAll(filter?: RecommendationFilter): Promise<Recommendation[]>;
  findByRunId(
    runId: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]>;
  findByCategory(
    category: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]>;
  findByStatus(
    status: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]>;

  // Statistics
  countByPriority(
    runId: string,
  ): Promise<Record<RecommendationPriority, number>>;
  countByCategory(runId: string): Promise<Record<string, number>>;
  countByStatus(runId: string): Promise<Record<string, number>>;
  getROIRanking(runId: string, limit?: number): Promise<Recommendation[]>;

  delete(id: string): Promise<void>;
  deleteByRunId(runId: string): Promise<number>;
  count(filter?: RecommendationFilter): Promise<number>;
}
