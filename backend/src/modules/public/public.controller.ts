import {
  Controller,
  Get,
  Param,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { PublicService } from './public.service';
import { Public } from '../../common/decorators/public.decorator';

@Controller('public')
export class PublicController {
  constructor(private publicService: PublicService) {}

  @Public()
  @Get('feed')
  async getFeed(
    @Query('cursor') cursor?: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('sort') sort?: 'recent' | 'trending',
  ) {
    return this.publicService.getFeed({ cursor, limit, sort });
  }

  @Public()
  @Get('blog/:slug')
  async getBlogBySlug(
    @Param('slug') slug: string,
    @Req() req: Request,
  ) {
    // Extract userId from JWT cookie if present (optional auth for like status)
    const reqAny = req as unknown as Record<string, unknown>;
    const userId = reqAny.user
      ? (reqAny.user as { sub: string }).sub
      : undefined;
    return this.publicService.getBlogBySlug(slug, userId);
  }
}
