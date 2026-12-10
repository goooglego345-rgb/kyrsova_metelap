import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsUUID,
  ValidateNested,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BaselineMetrics } from '../../domain/entities/system-baseline.entity.js';
import { ComparisonResult } from '../../domain/entities/test-comparison.entity.js';

export class ResponseTimeMetricsDto {
  @IsNumber()
  @Min(0)
  avg!: number;

  @IsNumber()
  @Min(0)
  p50!: number;

  @IsNumber()
  @Min(0)
  p95!: number;

  @IsNumber()
  @Min(0)
  p99!: number;
}

export class CpuMemoryMetricsDto {
  @IsNumber()
  @Min(0)
  avg!: number;

  @IsNumber()
  @Min(0)
  max!: number;
}

export class BaselineMetricsDto {
  @ValidateNested()
  @Type(() => ResponseTimeMetricsDto)
  responseTime!: ResponseTimeMetricsDto;

  @IsNumber()
  @Min(0)
  throughput!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  errorRate!: number;

  @ValidateNested()
  @Type(() => CpuMemoryMetricsDto)
  cpuUsage!: CpuMemoryMetricsDto;

  @ValidateNested()
  @Type(() => CpuMemoryMetricsDto)
  memoryUsage!: CpuMemoryMetricsDto;
}

export class CreateBaselineDto {
  @IsString()
  @Min(1)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(['development', 'staging', 'production'])
  environment!: 'development' | 'staging' | 'production';

  @ValidateNested()
  @Type(() => BaselineMetricsDto)
  metrics!: BaselineMetricsDto;
}

export class BaselineFilterDto {
  @IsOptional()
  @IsEnum(['development', 'staging', 'production'])
  environment?: 'development' | 'staging' | 'production';

  @IsOptional()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  name?: string;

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
  @IsEnum(['createdAt', 'updatedAt', 'name'])
  sortBy?: 'createdAt' | 'updatedAt' | 'name';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class BaselineResponseDto {
  id!: string;
  name!: string;
  description?: string;
  environment!: 'development' | 'staging' | 'production';
  metrics!: BaselineMetricsDto;
  createdAt!: Date;
  updatedAt!: Date;
  isActive!: boolean;
}

export class CompareRunsDto {
  @IsString()
  @Min(1)
  name!: string;

  @IsUUID()
  baselineRunId!: string;

  @IsUUID()
  compareRunId!: string;
}

export class ComparisonResultDto {
  metric!: string;
  baseline!: number;
  comparison!: number;
  delta!: number;
  deltaPercent!: number;
  improved!: boolean;
}

export class TestComparisonResponseDto {
  id!: string;
  name!: string;
  baselineRunId!: string;
  compareRunId!: string;
  results!: ComparisonResultDto[];
  createdAt!: Date;
  summary!: {
    improved: number;
    degraded: number;
    total: number;
    score: number;
  };
}
