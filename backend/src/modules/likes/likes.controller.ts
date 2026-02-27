import { Controller, Post, Param, Get } from '@nestjs/common';
import { LikesService } from './likes.service';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('likes')
export class LikesController {
  constructor(private likesService: LikesService) {}

  @Post('toggle/:blogId')
  async toggle(
    @CurrentUser() user: JwtPayload,
    @Param('blogId') blogId: string,
  ) {
    return this.likesService.toggle(user.sub, blogId);
  }

  @Get('status/:blogId')
  async status(
    @CurrentUser() user: JwtPayload,
    @Param('blogId') blogId: string,
  ) {
    const [liked, likeCount] = await Promise.all([
      this.likesService.hasUserLiked(user.sub, blogId),
      this.likesService.getLikeCount(blogId),
    ]);
    return { liked, likeCount };
  }
}
