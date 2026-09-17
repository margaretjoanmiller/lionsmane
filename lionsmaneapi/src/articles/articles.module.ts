import { Module } from '@nestjs/common';

import { ArticlesService } from './articles.service.js';

@Module({
  providers: [ArticlesService],
})
export class ArticlesModule {}
