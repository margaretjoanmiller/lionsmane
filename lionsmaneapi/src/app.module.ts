import { MikroORM, RequestContext } from '@mikro-orm/core';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from '@thallesp/nestjs-better-auth';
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

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: z.object({
        NODE_ENV: z
          .enum(['development', 'production', 'test', 'provision'])
          .default('development'),
        PORT: z.coerce.number().default(4000),
        POSTGRES_HOST: z.string().default('127.0.0.1'),
        POSTGRES_USER: z.string().default('lion'),
        POSTGRES_PASSWORD: z.string().default('pipgandalf'),
        POSTGRES_PORT: z.int().default(5432),
        POSTGRES_DB: z.string().default('lion'),
      }),
    }),
    LoggerModule.forRoot(),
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
          host: configService.get('QUEUE_HOST', 'localhost'),
          port: configService.get<number>('QUEUE_PORT', 6379),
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
