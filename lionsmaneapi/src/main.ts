import process from 'node:process';

import helmet from '@fastify/helmet';
import { StandardSchemaSerializerInterceptor, StandardSchemaValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, NestFactory, Reflector } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { HttpExceptionFilter } from 'nest-problem-details-filter';
import { Logger } from 'nestjs-pino';

import { AppModule } from './app.module.js';
import { createOpenApiDocument } from './openapi.js';
import { OrmExceptionFilter } from './orm-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ trustProxy: process.env.TRUST_PROXY || false }),
    {
      bodyParser: false,
      bufferLogs: true,
    },
  );

  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      validateCustomDecorators: true,
      transform: true,
    }),
  );

  const adapterHost = app.get(HttpAdapterHost);
  app.useGlobalFilters(new HttpExceptionFilter(adapterHost), new OrmExceptionFilter(adapterHost));

  app.useGlobalInterceptors(new StandardSchemaSerializerInterceptor(app.get(Reflector)));

  const documentFactory = () => createOpenApiDocument(app);
  SwaggerModule.setup('api', app, documentFactory, {
    ui: false,
  });

  app.use(
    '/reference',
    apiReference({
      url: '/api-json',
      withFastify: true,
    }),
  );

  app.useLogger(app.get(Logger));

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: [`'self'`],
        styleSrc: [`'self'`, `'unsafe-inline'`],
        imgSrc: [`'self'`, 'data:', 'validator.swagger.io'],
        scriptSrc: [`'self'`, `https:`, `'unsafe-inline'`],
      },
    },
  });

  app.enableCors({
    origin: [process.env.FRONTEND_URL || 'http://localhost:3000'],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
  });

  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 4000, '0.0.0.0');
}
await bootstrap();
