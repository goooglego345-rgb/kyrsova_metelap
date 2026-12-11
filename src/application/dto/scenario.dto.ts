import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsArray,
  ValidateNested,
  Min,
  Max,
  IsUUID,
  IsBoolean,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LoadType } from '../../domain/value-objects/load-type.js';
import {
  DataVolumeConfig,
  DataDistribution,
} from '../../domain/value-objects/data-volume-config.js';
import {
  EndpointConfig,
  HttpMethod,
  AuthConfig,
  EndpointAssertion,
  AssertionOperator,
} from '../../domain/value-objects/endpoint-config.js';
import { PerformanceAssertion } from '../../domain/value-objects/performance-assertion.js';
import { MetricType } from '../../domain/value-objects/metric-type.js';
import { RunStatus } from '../../domain/value-objects/run-status.js';

export class DataVolumeConfigDto {
  @IsNumber()
  @Min(1)
  records!: number;

  @IsString()
  sizeEstimate!: string;

  @IsEnum(DataDistribution)
  distribution!: DataDistribution;

  @IsOptional()
  @IsNumber()
  seed?: number;

  @IsOptional()
  @IsString()
  customGenerator?: string;
}

export class AuthConfigDto {
  @IsEnum(['BEARER', 'BASIC', 'API_KEY', 'CUSTOM'])
  type!: 'BEARER' | 'BASIC' | 'API_KEY' | 'CUSTOM';

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsString()
  apiKey?: string;

  @IsOptional()
  @IsString()
  headerName?: string;

  @IsOptional()
  customHeaders?: Record<string, string>;
}

export class EndpointAssertionDto {
  @IsEnum(MetricType)
  metric!: MetricType;

  @IsEnum(AssertionOperator)
  operator!: AssertionOperator;

  @IsNumber()
  threshold!: number;

  @IsOptional()
  @IsString()
  window?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  percentile?: number;
}

export class EndpointConfigDto {
  @IsString()
  path!: string;

  @IsEnum(HttpMethod)
  method!: HttpMethod;

  @IsNumber()
  @Min(1)
  @Max(100)
  weight!: number;

  @IsOptional()
  headers?: Record<string, string>;

  @IsOptional()
  payload?: Record<string, unknown> | string;

  @IsOptional()
  queryParams?: Record<string, string>;

  @IsOptional()
  @ValidateNested()
  @Type(() => AuthConfigDto)
  auth?: AuthConfigDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EndpointAssertionDto)
  assertions?: EndpointAssertionDto[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  thinkTimeMs?: number;
}

export class PerformanceAssertionDto {
  @IsString()
  id!: string;

  @IsString()
  name!: string;

  @IsEnum(MetricType)
  metric!: MetricType;

  @IsEnum(AssertionOperator)
  operator!: AssertionOperator;

  @IsNumber()
  threshold!: number;

  @IsString()
  window!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  percentile?: number;

  @IsOptional()
  @IsString()
  endpoint?: string;

  @IsEnum(['FAIL', 'WARN'])
  severity!: 'FAIL' | 'WARN';

  @IsOptional()
  @IsBoolean()
  enabled: boolean = true;
}

export class CreateScenarioDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(LoadType)
  type!: LoadType;

  @IsNumber()
  @Min(1)
  @Max(500) // ?????? ??? ?????????? ???????????? (DoS)
  virtualUsers!: number;

  @IsNumber()
  @Min(5)
  @Max(3600) // ???????? 1 ??????
  durationSeconds!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rampUpSeconds?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rampDownSeconds?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => DataVolumeConfigDto)
  dataVolumeConfig?: DataVolumeConfigDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EndpointConfigDto)
  endpoints!: EndpointConfigDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PerformanceAssertionDto)
  assertions?: PerformanceAssertionDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class UpdateScenarioDto {
  @IsOptional()
  @IsString()
  @Min(1)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(500) // ?????? ??? ?????????? ???????????? (DoS)
  virtualUsers?: number;

  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(3600) // ???????? 1 ??????
  durationSeconds?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rampUpSeconds?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rampDownSeconds?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => DataVolumeConfigDto)
  dataVolumeConfig?: DataVolumeConfigDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EndpointConfigDto)
  endpoints?: EndpointConfigDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PerformanceAssertionDto)
  assertions?: PerformanceAssertionDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class ScenarioFilterDto {
  @IsOptional()
  @IsEnum(LoadType)
  type?: LoadType;

  @IsOptional()
  @IsEnum(RunStatus)
  status?: RunStatus;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  name?: string;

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
  @IsEnum(['createdAt', 'updatedAt', 'name'])
  sortBy?: 'createdAt' | 'updatedAt' | 'name';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class ScenarioResponseDto {
  id!: string;
  name!: string;
  description?: string;
  type!: LoadType;
  status!: string;
  virtualUsers!: number;
  durationSeconds!: number;
  rampUpSeconds!: number;
  rampDownSeconds!: number;
  dataVolumeConfig?: DataVolumeConfigDto;
  endpoints!: EndpointConfigDto[];
  assertions?: PerformanceAssertionDto[];
  tags!: string[];
  createdAt!: Date;
  updatedAt!: Date;
}

export class DuplicateScenarioDto {
  @IsString()
  @Min(1)
  newName!: string;
}
