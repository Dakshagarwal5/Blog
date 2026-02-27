import { Module } from '@nestjs/common';
import { BlogsService } from './blogs.service';
import { BlogsController } from './blogs.controller';
import { OwnershipGuard } from '../../common/guards/ownership.guard';

@Module({
  controllers: [BlogsController],
  providers: [BlogsService, OwnershipGuard],
  exports: [BlogsService],
})
export class BlogsModule {}
