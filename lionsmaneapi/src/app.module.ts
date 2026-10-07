import { MikroORM, RequestContext } from '@mikro-orm/core';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ResilienceModule } from '@nestjs/resilience';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { HTTPError } from 'ky';
import { LoggerModule } from 'nestjs-pino';
import { z } from 'zod';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ArticlesModule } from './articles/articles.module.js';
import { CronModule } from './cron/cron.module.js';
import { FeedsModule } from './feeds/feeds.module.js';
import { FetcherModule } from './fetcher/fetcher.module.js';
import { FetcherService } from './fetcher/fetcher.service.js';
import { FoldersModule } from './folders/folders.module.js';
import { createAuth } from './lib/auth.js';
import config from './mikro-orm.config.js';

const isRetryableFeedError = (e: unknown) =>
  e instanceof HTTPError
    ? e.response.status === 408 ||
      e.response.status === 429 ||
      e.response.status >= 500
    : true;

const isServerFailure = (e: unknown) =>
  e instanceof HTTPError
    ? e.response.status === 429 || e.response.status >= 500
    : true;

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: z.object({
        NODE_ENV: z
          .enum(['development', 'production', 'test', 'provision'])
          .default('development'),
        PORT: z.coerce.number().default(4000),
        POSTGRES_HOST: z.string(),
        POSTGRES_USER: z.string(),
        POSTGRES_PASSWORD: z.string(),
        POSTGRES_PORT: z.coerce.number(),
        POSTGRES_DB: z.string(),
        VALKEY_HOST: z.string(),
        VALKEY_PORT: z.coerce.number().default(6379),
        BETTER_AUTH_SECRET: z.string(),
      }),
    }),
    LoggerModule.forRoot(),
    ResilienceModule.forRoot({
      defaults: {
        timeout: '5s',
      },
      presets: {
        fetcher: {
          retry: {
            attempts: 3,
            retryIf: isRetryableFeedError,
          },
          timeout: '5s',
          circuitBreaker: {
            failureRateThreshold: 50,
            minimumCalls: 10,
            openDuration: '30s',
            recordIf: isServerFailure,
          },
        },
      },
    }),
    MikroOrmModule.forRoot(config),
    ScheduleModule.forRoot(),
    AuthModule.forRootAsync({
      imports: [MikroOrmModule],
      inject: [MikroORM],
      useFactory: (orm: MikroORM) => ({
        auth: createAuth(orm),
        middleware: (_req, _res, next) => {
          RequestContext.create(orm.em, next);
        },
        bodyParser: {
          json: { limit: '2mb' },
          urlencoded: { limit: '2mb', extended: true },
          rawBody: true,
        },
      }),
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 10,
        },
      ],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          host: configService.get('VALKEY_HOST'),
          port: configService.get('VALKEY_PORT'),
        },
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: true,
        },
      }),
      inject: [ConfigService],
    }),
    FeedsModule,
    FetcherModule,
    ArticlesModule,
    FoldersModule,
    CronModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    FetcherService,
  ],
})
export class AppModule {}
