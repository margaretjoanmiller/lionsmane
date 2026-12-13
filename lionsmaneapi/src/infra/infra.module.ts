import { MikroOrmModule } from '@mikro-orm/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';
import { ResilienceModule } from '@nestjs/resilience';
import { createPostgresBackend } from 'bullmq';
import { drizzle } from 'drizzle-orm/node-postgres';
import { LoggerModule } from 'nestjs-pino';
import { z } from 'zod';

import { relations } from '../db/relations.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: z.object({
        NODE_ENV: z.enum(['development', 'production', 'test', 'provision']).default('development'),
        PORT: z.coerce.number().default(4000),
        DATABASE_URL: z.string(),
        QUEUE_DATABASE_URL: z.string(),
        BETTER_AUTH_SECRET: z.string(),
      }),
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: {
          level: configService.get('NODE_ENV') === 'production' ? 'error' : 'debug',
          transport:
            configService.get('NODE_ENV') === 'production' ? undefined : { target: 'pino-pretty' },
        },
      }),
    }),
    ResilienceModule.forRoot({
      defaults: {
        timeout: '5s',
      },
    }),
    DrizzleModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        drizzle,
        connection: configService.getOrThrow<string>('DATABASE_URL'),
        relations,
      }),
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        backendFactory: createPostgresBackend,
        connection: {
          url: configService.getOrThrow<string>('QUEUE_DATABASE_URL'),
          migrate: true,
        },
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: true,
        },
      }),
      inject: [ConfigService],
    }),
  ],
})
export class InfraModule {}
