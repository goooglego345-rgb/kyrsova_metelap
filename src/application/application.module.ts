import { Module } from '@nestjs/common';
import { DatabaseModule } from '../infrastructure/database/database.module.js';
import { ScenarioService } from './services/scenario.service.js';
import { TestRunService } from './services/test-run.service.js';
import { MetricsService } from './services/metrics.service.js';
import { AnalysisService } from './services/analysis.service.js';
import { ProfilingService } from './services/profiling.service.js';
import { BaselineService } from './services/baseline.service.js';

@Module({
  imports: [DatabaseModule],
  providers: [
    ScenarioService,
    TestRunService,
    MetricsService,
    AnalysisService,
    ProfilingService,
    BaselineService,
  ],
  exports: [
    ScenarioService,
    TestRunService,
    MetricsService,
    AnalysisService,
    ProfilingService,
    BaselineService,
  ],
})
export class ApplicationModule {}
