import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  ValidateNested,
  IsArray,
  Min,
  Max,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

export class StartProfilingDto {
  @IsUUID()
  runId!: string;

  @IsEnum(['cpu', 'heap', 'event-loop', 'custom', 'wall'])
  type!: 'cpu' | 'heap' | 'event-loop' | 'custom' | 'wall';

  @IsEnum(['clinic', '0x', 'node-inspect', 'v8-profiler', 'custom'])
  tool!: 'clinic' | '0x' | 'node-inspect' | 'v8-profiler' | 'custom';

  @IsOptional()
  config?: Record<string, unknown>;
}

export class ProfilingSessionFilterDto {
  @IsOptional()
  @IsUUID()
  runId?: string;

  @IsOptional()
  @IsEnum(['cpu', 'heap', 'event-loop', 'custom', 'wall'])
  type?: 'cpu' | 'heap' | 'event-loop' | 'custom' | 'wall';

  @IsOptional()
  @IsEnum(['clinic', '0x', 'node-inspect', 'v8-profiler', 'custom'])
  tool?: 'clinic' | '0x' | 'node-inspect' | 'v8-profiler' | 'custom';

  @IsOptional()
  @IsEnum(['RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED'])
  status?: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

  @IsOptional()
  @Type(() => Date)
  startedAfter?: Date;

  @IsOptional()
  @Type(() => Date)
  startedBefore?: Date;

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
  @IsEnum(['startedAt', 'endedAt'])
  sortBy?: 'startedAt' | 'endedAt';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class ProfilingArtifactsDto {
  @IsOptional()
  @IsString()
  flamegraph?: string;

  @IsOptional()
  @IsString()
  report?: string;

  @IsOptional()
  @IsString()
  raw?: string;

  @IsOptional()
  @IsString()
  cpuProfile?: string;

  @IsOptional()
  @IsString()
  heapSnapshot?: string;

  @IsOptional()
  @IsString()
  timeline?: string;

  // Allow additional custom properties
  [key: string]: string | undefined;
}

export class CompleteProfilingDto {
  @IsUUID()
  sessionId!: string;

  @ValidateNested()
  @Type(() => ProfilingArtifactsDto)
  artifacts!: ProfilingArtifactsDto;
}

export class FailProfilingDto {
  @IsUUID()
  sessionId!: string;

  @IsString()
  error!: string;
}

export class CancelProfilingDto {
  @IsUUID()
  sessionId!: string;
}

export class ProfilingSessionResponseDto {
  id!: string;
  runId!: string;
  type!: 'cpu' | 'heap' | 'event-loop' | 'custom' | 'wall';
  tool!: 'clinic' | '0x' | 'node-inspect' | 'v8-profiler' | 'custom';
  startedAt!: Date;
  endedAt?: Date;
  status!: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  artifacts?: ProfilingArtifactsDto;
  config?: Record<string, unknown>;
  error?: string;
  durationMs?: number;
}
