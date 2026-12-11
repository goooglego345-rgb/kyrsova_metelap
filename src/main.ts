import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Performance Testing System API')
    .setDescription(
      'API for load testing, performance analysis, and optimization recommendations',
    )
    .setVersion('2.0 (Secured)')
    .addTag('Scenarios', 'Load test scenario management')
    .addTag('Test Runs', 'Test execution management')
    .addTag('Metrics', 'Performance metrics collection and analysis')
    .addTag('Analysis', 'Bottleneck detection and recommendations')
    .addTag('Profiling', 'Profiling session management')
    .addTag(
      'Baselines & Comparisons',
      'Performance baselines and run comparisons',
    )
    .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'x-api-key')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // CORS
  app.enableCors();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log('Application running on http://localhost:' + port);
  console.log('Swagger docs at http://localhost:' + port + '/api/docs');
}

await bootstrap();
