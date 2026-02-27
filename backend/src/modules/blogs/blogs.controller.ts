import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { OwnershipGuard } from '../../common/guards/ownership.guard';

@Controller('blogs')
export class BlogsController {
  constructor(private blogsService: BlogsService) {}

  @Post()
  async create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateBlogDto,
  ) {
    return this.blogsService.create(user.sub, dto);
  }

  @Get()
  async findAll(@CurrentUser() user: JwtPayload) {
    return this.blogsService.findAllByAuthor(user.sub);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.blogsService.findById(id);
  }

  @Patch(':id')
  @UseGuards(OwnershipGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBlogDto,
  ) {
    return this.blogsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(OwnershipGuard)
  async delete(@Param('id') id: string) {
    return this.blogsService.delete(id);
  }
}
