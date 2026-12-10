import { Bottleneck } from '../entities/bottleneck.entity.js';
import {
  BottleneckType,
  RecommendationPriority,
} from '../value-objects/index.js';

export interface BottleneckFilter {
  runId?: string;
  type?: BottleneckType;
  severity?: RecommendationPriority;
  isResolved?: boolean;
  location?: string;
  detectedAfter?: Date;
  detectedBefore?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'detectedAt' | 'severity';
  sortOrder?: 'asc' | 'desc';
}

export interface BottleneckRepositoryPort {
  save(bottleneck: Bottleneck): Promise<Bottleneck>;
  saveMany(bottlenecks: Bottleneck[]): Promise<Bottleneck[]>;
  findById(id: string): Promise<Bottleneck | null>;
  findAll(filter?: BottleneckFilter): Promise<Bottleneck[]>;
  findByRunId(runId: string, filter?: BottleneckFilter): Promise<Bottleneck[]>;
  findUnresolvedByRunId(runId: string): Promise<Bottleneck[]>;
  findByType(
    type: BottleneckType,
    filter?: BottleneckFilter,
  ): Promise<Bottleneck[]>;

  // Statistics
  countByType(runId: string): Promise<Record<BottleneckType, number>>;
  countBySeverity(
    runId: string,
  ): Promise<Record<RecommendationPriority, number>>;
  getTopBottlenecks(runId: string, limit: number): Promise<Bottleneck[]>;

  delete(id: string): Promise<void>;
  deleteByRunId(runId: string): Promise<number>;
  count(filter?: BottleneckFilter): Promise<number>;
}
