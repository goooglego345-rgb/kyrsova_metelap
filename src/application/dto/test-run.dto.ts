import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsUUID,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RunStatus } from '../../domain/value-objects/run-status.js';

export class TestRunSummaryDto {
  @IsNumber()
  @Min(0)
  totalRequests!: number;

  @IsNumber()
  @Min(0)
  successfulRequests!: number;

  @IsNumber()
  @Min(0)
  failedRequests!: number;

  @IsNumber()
  @Min(0)
  avgResponseTime!: number;

  @IsNumber()
  @Min(0)
  p50ResponseTime!: number;

  @IsNumber()
  @Min(0)
  p95ResponseTime!: number;

  @IsNumber()
  @Min(0)
  p99ResponseTime!: number;

  @IsNumber()
  @Min(0)
  minResponseTime!: number;

  @IsNumber()
  @Min(0)
  maxResponseTime!: number;

  @IsNumber()
  @Min(0)
  throughput!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  errorRate!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  avgCpuUsage!: number;

  @IsNumber()
  @Min(0)
  avgMemoryUsage!: number;

  @IsNumber()
  @Min(0)
  peakMemoryUsage!: number;
}

export class StartTestRunDto {
  @IsUUID()
  scenarioId!: string;
}

export class CompleteTestRunDto {
  @IsUUID()
  runId!: string;

  @ValidateNested()
  @Type(() => TestRunSummaryDto)
  summary!: TestRunSummaryDto;
}

export class TestRunFilterDto {
  @IsOptional()
  @IsUUID()
  scenarioId?: string;

  @IsOptional()
  @IsEnum(['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED'])
  status?: RunStatus;

  @IsOptional()
  @Type(() => Date)
  startedAfter?: Date;

  @IsOptional()
  @Type(() => Date)
  startedBefore?: Date;

  @IsOptional()
  @Type(() => Date)
  completedAfter?: Date;

  @IsOptional()
  @Type(() => Date)
  completedBefore?: Date;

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
  @IsEnum(['startedAt', 'completedAt', 'createdAt'])
  sortBy?: 'startedAt' | 'completedAt' | 'createdAt';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class TestRunResponseDto {
  id!: string;
  scenarioId!: string;
  status!: RunStatus;
  configSnapshot!: Record<string, unknown>;
  startedAt?: Date;
  completedAt?: Date;
  createdAt!: Date;
  updatedAt!: Date;
  summary?: TestRunSummaryDto;
  durationMs?: number;
}

export class TestRunMetricsSummaryDto {
  totalRequests!: number;
  successfulRequests!: number;
  failedRequests!: number;
  avgResponseTime!: number;
  p50ResponseTime!: number;
  p95ResponseTime!: number;
  p99ResponseTime!: number;
  throughput!: number;
  errorRate!: number;
}
