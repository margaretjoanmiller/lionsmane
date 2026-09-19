import { MikroOrmModule } from "@mikro-orm/nestjs";
import { BullModule } from "@nestjs/bullmq";
import { Module, StandardSchemaSerializerInterceptor, UseInterceptors } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "@thallesp/nestjs-better-auth";
import { LoggerModule } from "nestjs-pino";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ArticlesModule } from "./articles/articles.module.js";
import { FeedsModule } from "./feeds/feeds.module.js";
import { FetcherModule } from "./fetcher/fetcher.module.js";
import { FetcherService } from "./fetcher/fetcher.service.js";
import { auth } from "./lib/auth.js";
import { FoldersModule } from "./folders/folders.module.js";
import config from "./mikro-orm.config.js";

@UseInterceptors(StandardSchemaSerializerInterceptor)
@Module({
  imports: [
    ConfigModule.forRoot(),
    LoggerModule.forRoot(),
    AuthModule.forRoot({
      auth,
      bodyParser: {
        json: { limit: "2mb" },
        urlencoded: { limit: "2mb", extended: true },
        rawBody: true,
      },
    }),
    MikroOrmModule.forRoot(config),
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
          host: configService.get("QUEUE_HOST", "localhost"),
          port: configService.get<number>("QUEUE_PORT", 6379),
        },
      }),
      inject: [ConfigService],
    }),
    FeedsModule,
    FetcherModule,
    ArticlesModule,
    FoldersModule,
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
