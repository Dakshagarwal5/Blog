import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Post(':blogId')
  async create(
    @CurrentUser() user: JwtPayload,
    @Param('blogId') blogId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(user.sub, blogId, dto);
  }

  @Get(':blogId')
  async findByBlog(
    @Param('blogId') blogId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.commentsService.findByBlog(blogId, page, limit);
  }

  @Delete(':id')
  async delete(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.commentsService.delete(id, user.sub);
  }
}
