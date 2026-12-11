import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ApplicationModule } from './application/application.module.js';
import { InfrastructureModule } from './infrastructure/infrastructure.module.js';
import { InterfacesModule } from './interfaces/interfaces.module.js';
import { SecurityModule } from './infrastructure/security/security.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more -- out of the box. Sign up at https://observe.nestjs.com,
    // then run npx @nestjs/observe link to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'performance-testing-system',
    }),
    ApplicationModule,
    InfrastructureModule,
    InterfacesModule,
    SecurityModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
