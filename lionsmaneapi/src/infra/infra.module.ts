import { MikroOrmModule } from '@mikro-orm/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ResilienceModule } from '@nestjs/resilience';
import { createPostgresBackend } from 'bullmq';
import { LoggerModule } from 'nestjs-pino';
import { z } from 'zod';

import config from '../mikro-orm.config.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: z.object({
        NODE_ENV: z.enum(['development', 'production', 'test', 'provision']).default('development'),
        PORT: z.coerce.number().default(4000),
        POSTGRES_HOST: z.string(),
        POSTGRES_USER: z.string(),
        POSTGRES_PASSWORD: z.string(),
        POSTGRES_PORT: z.coerce.number(),
        POSTGRES_DB_MAIN: z.string(),
        POSTGRES_DB_QUEUE: z.string(),
        BETTER_AUTH_SECRET: z.string().min(1),
        TRUST_PROXY: z.string().optional(),
        MAIL_TRANSPORT: z.string(),
        MAIL_FROM: z.email(),
        SMTP_URL: z.string(),
        RESEND_API_KEY: z.string(),
      }),
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: {
          redact: [
            'req.headers.cookie',
            'req.headers.authorization',
            'req.headers["x-api-key"]',
            'res.headers["set-cookie"]',
          ],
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
    MikroOrmModule.forRoot(config),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        backendFactory: createPostgresBackend,
        connection: {
          host: configService.get('POSTGRES_HOST'),
          port: configService.get('POSTGRES_PORT'),
          user: configService.get('POSTGRES_USER'),
          password: configService.get('POSTGRES_PASSWORD'),
          database: configService.get('POSTGRES_DB_QUEUE'),
          migrate: true,
        },
      }),
      inject: [ConfigService],
    }),
  ],
})
export class InfraModule {}
