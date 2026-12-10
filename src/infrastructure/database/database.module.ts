import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import {
  LoadScenarioPrismaRepository,
  TestRunPrismaRepository,
  PerformanceMetricPrismaRepository,
  BottleneckPrismaRepository,
  RecommendationPrismaRepository,
  ProfilingSessionPrismaRepository,
  SystemBaselinePrismaRepository,
  TestComparisonPrismaRepository,
} from './repositories/index.js';

export const LOAD_SCENARIO_REPOSITORY = 'LOAD_SCENARIO_REPOSITORY';
export const TEST_RUN_REPOSITORY = 'TEST_RUN_REPOSITORY';
export const PERFORMANCE_METRIC_REPOSITORY = 'PERFORMANCE_METRIC_REPOSITORY';
export const BOTTLENECK_REPOSITORY = 'BOTTLENECK_REPOSITORY';
export const RECOMMENDATION_REPOSITORY = 'RECOMMENDATION_REPOSITORY';
export const PROFILING_SESSION_REPOSITORY = 'PROFILING_SESSION_REPOSITORY';
export const SYSTEM_BASELINE_REPOSITORY = 'SYSTEM_BASELINE_REPOSITORY';
export const TEST_COMPARISON_REPOSITORY = 'TEST_COMPARISON_REPOSITORY';

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: LOAD_SCENARIO_REPOSITORY,
      useClass: LoadScenarioPrismaRepository,
    },
    {
      provide: TEST_RUN_REPOSITORY,
      useClass: TestRunPrismaRepository,
    },
    {
      provide: PERFORMANCE_METRIC_REPOSITORY,
      useClass: PerformanceMetricPrismaRepository,
    },
    {
      provide: BOTTLENECK_REPOSITORY,
      useClass: BottleneckPrismaRepository,
    },
    {
      provide: RECOMMENDATION_REPOSITORY,
      useClass: RecommendationPrismaRepository,
    },
    {
      provide: PROFILING_SESSION_REPOSITORY,
      useClass: ProfilingSessionPrismaRepository,
    },
    {
      provide: SYSTEM_BASELINE_REPOSITORY,
      useClass: SystemBaselinePrismaRepository,
    },
    {
      provide: TEST_COMPARISON_REPOSITORY,
      useClass: TestComparisonPrismaRepository,
    },
  ],
  exports: [
    LOAD_SCENARIO_REPOSITORY,
    TEST_RUN_REPOSITORY,
    PERFORMANCE_METRIC_REPOSITORY,
    BOTTLENECK_REPOSITORY,
    RECOMMENDATION_REPOSITORY,
    PROFILING_SESSION_REPOSITORY,
    SYSTEM_BASELINE_REPOSITORY,
    TEST_COMPARISON_REPOSITORY,
    PrismaModule,
  ],
})
export class DatabaseModule {}
