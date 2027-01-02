import { join } from 'node:path';

import { MikroORM, RequestContext } from '@mikro-orm/core';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Logger, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { FileTemplateEngine, Mailer, MailModule } from '@nestjs/mail';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from '@thallesp/nestjs-better-auth';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ArticlesModule } from './articles/articles.module.js';
import { FeedsModule } from './feeds/feeds.module.js';
import { FetcherModule } from './fetcher/fetcher.module.js';
import { FoldersModule } from './folders/folders.module.js';
import { InfraModule } from './infra/infra.module.js';
import { CLIENT_IP_HEADER, createAuth } from './lib/auth.js';
import { mailTransport } from './mail-transport.js';

@Module({
  imports: [
    InfraModule,
    MailModule.forRootAsync({
      useFactory: () => ({
        transport: mailTransport(),
        templates: new FileTemplateEngine({
          dir: join(import.meta.dirname, 'mail/templates'),
          layout: 'layout',
          cache: process.env.NODE_ENV === 'production',
        }),
        from: process.env.MAIL_FROM ?? 'Admin <admin@example.com>',
      }),
    }),
    AuthModule.forRootAsync({
      imports: [MikroOrmModule],
      inject: [MikroORM, Mailer],
      useFactory: (orm: MikroORM, mailer: Mailer) => ({
        auth: createAuth(orm, mailer),
        middleware: (req, _res, next) => {
          req.headers[CLIENT_IP_HEADER] = req.ip;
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
          limit: 300,
        },
      ],
    }),
    FeedsModule,
    FetcherModule,
    ArticlesModule,
    FoldersModule,
    InfraModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
