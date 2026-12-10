import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module.js';
import { ScenarioController } from './controllers/scenario.controller.js';
import { TestRunController } from './controllers/test-run.controller.js';
import { MetricsController } from './controllers/metrics.controller.js';
import { AnalysisController } from './controllers/analysis.controller.js';
import { ProfilingController } from './controllers/profiling.controller.js';
import { BaselineController } from './controllers/baseline.controller.js';

@Module({
  imports: [ApplicationModule],
  controllers: [
    ScenarioController,
    TestRunController,
    MetricsController,
    AnalysisController,
    ProfilingController,
    BaselineController,
  ],
})
export class HttpModule {}
