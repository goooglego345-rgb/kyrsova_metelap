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
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MetricType } from '../../domain/value-objects/metric-type.js';
import {
  AggregatedMetric,
  TimeSeriesPoint,
} from '../../domain/repositories/performance-metric.repository.js';

export class MetricLabelDto {
  @IsOptional()
  @IsString()
  endpoint?: string;

  @IsOptional()
  @IsString()
  method?: string;

  @IsOptional()
  percentile?: string | number;

  @IsOptional()
  @IsString()
  scenarioId?: string;

  @IsOptional()
  @IsString()
  runId?: string;
}

export class CollectMetricsDto {
  @IsUUID()
  runId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SingleMetricDto)
  metrics!: SingleMetricDto[];
}

export class SingleMetricDto {
  @IsEnum(MetricType)
  type!: MetricType;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  timestamp!: Date;

  @IsNumber()
  value!: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => MetricLabelDto)
  labels?: MetricLabelDto;

  @IsOptional()
  metadata?: Record<string, unknown>;
}

export class MetricFilterDto {
  @IsOptional()
  @IsUUID()
  runId?: string;

  @IsOptional()
  @IsEnum(MetricType)
  type?: MetricType;

  @IsOptional()
  @IsString()
  endpoint?: string;

  @IsOptional()
  percentile?: string | number;

  @IsOptional()
  @Type(() => Date)
  since?: Date;

  @IsOptional()
  @Type(() => Date)
  until?: Date;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  limit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number;

  @IsOptional()
  @IsEnum(['timestamp', 'value'])
  sortBy?: 'timestamp' | 'value';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class AggregatedMetricResponseDto implements AggregatedMetric {
  type!: MetricType;
  count!: number;
  min!: number;
  max!: number;
  avg!: number;
  sum!: number;
  percentiles!: Record<number, number>;
}

export class TimeSeriesPointResponseDto implements TimeSeriesPoint {
  timestamp!: Date;
  value!: number;
}

export class MetricsSummaryResponseDto {
  [key: string]: AggregatedMetricResponseDto;
}

export class PercentilesResponseDto {
  [percentile: number]: number;
}
