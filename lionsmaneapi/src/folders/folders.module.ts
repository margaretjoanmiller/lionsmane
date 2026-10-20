import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';

import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { FoldersController } from './folders.controller.js';
import { FoldersService } from './folders.service.js';

@Module({
  imports: [MikroOrmModule.forFeature([Subscriptions, Folders])],
  controllers: [FoldersController],
  providers: [FoldersService],
})
export class FoldersModule {}
