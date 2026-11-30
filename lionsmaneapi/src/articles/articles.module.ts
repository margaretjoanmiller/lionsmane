import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';

import { Articles } from '../entities/Articles.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { UserArticles } from '../entities/UserArticles.js';
import { ArticlesController } from './articles.controller.js';
import { ArticlesService } from './articles.service.js';

@Module({
  imports: [MikroOrmModule.forFeature([Subscriptions, Articles, UserArticles])],
  providers: [ArticlesService],
  controllers: [ArticlesController],
})
export class ArticlesModule {}
