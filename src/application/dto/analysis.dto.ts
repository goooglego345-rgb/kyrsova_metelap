import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsUUID,
  ValidateNested,
  IsArray,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BottleneckType } from '../../domain/value-objects/bottleneck-type.js';
import { RecommendationPriority } from '../../domain/value-objects/recommendation-priority.js';
import { BottleneckEvidence } from '../../domain/entities/bottleneck.entity.js';
import { RecommendationMetrics } from '../../domain/entities/recommendation.entity.js';

export class DetectBottlenecksDto {
  @IsUUID()
  runId!: string;
}

export class BottleneckFilterDto {
  @IsOptional()
  @IsUUID()
  runId?: string;

  @IsOptional()
  @IsEnum(BottleneckType)
  type?: BottleneckType;

  @IsOptional()
  @IsEnum(RecommendationPriority)
  severity?: RecommendationPriority;

  @IsOptional()
  isResolved?: boolean;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @Type(() => Date)
  detectedAfter?: Date;

  @IsOptional()
  @Type(() => Date)
  detectedBefore?: Date;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number;

  @IsOptional()
  @IsEnum(['detectedAt', 'severity'])
  sortBy?: 'detectedAt' | 'severity';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class BottleneckEvidenceDto implements BottleneckEvidence {
  @IsString()
  metric!: string;

  @IsNumber()
  value!: number;

  @IsNumber()
  threshold!: number;

  @IsString()
  unit!: string;

  @IsString()
  window!: string;

  @IsOptional()
  @IsNumber()
  samples?: number;

  @IsOptional()
  @IsEnum(['increasing', 'decreasing', 'stable'])
  trend?: 'increasing' | 'decreasing' | 'stable';
}

export class BottleneckResponseDto {
  id!: string;
  runId!: string;
  type!: BottleneckType;
  severity!: RecommendationPriority;
  title!: string;
  description!: string;
  location?: string;
  evidence?: BottleneckEvidenceDto;
  detectedAt!: Date;
  resolvedAt?: Date;
  isResolved!: boolean;
}

export class ResolveBottleneckDto {
  @IsUUID()
  bottleneckId!: string;
}

export class GenerateRecommendationsDto {
  @IsUUID()
  runId!: string;
}

export class RecommendationFilterDto {
  @IsOptional()
  @IsUUID()
  runId?: string;

  @IsOptional()
  @IsEnum(RecommendationPriority)
  priority?: RecommendationPriority;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsEnum(['PENDING', 'IN_PROGRESS', 'DONE', 'VERIFIED'])
  status?: 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'VERIFIED';

  @IsOptional()
  @Type(() => Date)
  createdAfter?: Date;

  @IsOptional()
  @Type(() => Date)
  createdBefore?: Date;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number;

  @IsOptional()
  @IsEnum(['createdAt', 'priority', 'category'])
  sortBy?: 'createdAt' | 'priority' | 'category';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class RecommendationMetricsDto implements RecommendationMetrics {
  @IsString()
  metric!: string;

  @IsNumber()
  before!: number;

  @IsOptional()
  @IsNumber()
  after?: number;

  @IsString()
  unit!: string;

  @IsOptional()
  @IsNumber()
  improvement?: number;
}

export class RecommendationResponseDto {
  id!: string;
  runId!: string;
  priority!: RecommendationPriority;
  category!: string;
  title!: string;
  description!: string;
  impact!: string;
  effort!: 'low' | 'medium' | 'high';
  codeRef?: string;
  beforeMetric?: RecommendationMetricsDto;
  afterMetric?: RecommendationMetricsDto;
  status!: 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'VERIFIED';
  createdAt!: Date;
  updatedAt!: Date;
}

export class StartRecommendationDto {
  @IsUUID()
  recommendationId!: string;
}

export class CompleteRecommendationDto {
  @IsUUID()
  recommendationId!: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => RecommendationMetricsDto)
  afterMetric?: RecommendationMetricsDto;
}

export class VerifyRecommendationDto {
  @IsUUID()
  recommendationId!: string;
}

export class AnalysisSummaryResponseDto {
  bottlenecks!: {
    total: number;
    byType: Record<string, number>;
    bySeverity: Record<string, number>;
    unresolved: number;
  };
  recommendations!: {
    total: number;
    byPriority: Record<string, number>;
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
  };
}
