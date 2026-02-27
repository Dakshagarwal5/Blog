import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import slugify from 'slugify';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Injectable()
export class BlogsService {
  constructor(private prisma: PrismaService) {}

  async create(authorId: string, dto: CreateBlogDto) {
    const slug = await this.generateUniqueSlug(dto.title);
    const estimatedReadTime = this.calculateReadTime(dto.content);

    // Background summary generation (stub — wire BullMQ here for async processing)
    const summary = this.generateSummary(dto.content);

    return this.prisma.blog.create({
      data: {
        title: dto.title,
        slug,
        content: dto.content,
        summary,
        published: dto.published ?? false,
        estimatedReadTime,
        authorId,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        published: true,
        estimatedReadTime: true,
        createdAt: true,
      },
    });
  }

  async findAllByAuthor(authorId: string) {
    return this.prisma.blog.findMany({
      where: { authorId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        published: true,
        estimatedReadTime: true,
        viewCount: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });
  }

  async findById(id: string) {
    const blog = await this.prisma.blog.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        summary: true,
        published: true,
        estimatedReadTime: true,
        viewCount: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            username: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    return blog;
  }

  async update(id: string, dto: UpdateBlogDto) {
    const data: Record<string, unknown> = {};

    if (dto.title !== undefined) {
      data.title = dto.title;
      data.slug = await this.generateUniqueSlug(dto.title);
    }

    if (dto.content !== undefined) {
      data.content = dto.content;
      data.estimatedReadTime = this.calculateReadTime(dto.content);
      data.summary = this.generateSummary(dto.content);
    }

    if (dto.published !== undefined) {
      data.published = dto.published;
    }

    return this.prisma.blog.update({
      where: { id },
      data,
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        published: true,
        estimatedReadTime: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async delete(id: string) {
    await this.prisma.blog.delete({ where: { id } });
    return { message: 'Blog deleted successfully' };
  }

  private async generateUniqueSlug(title: string): Promise<string> {
    const baseSlug = slugify(title, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 0;

    while (true) {
      const existing = await this.prisma.blog.findUnique({
        where: { slug },
        select: { id: true },
      });

      if (!existing) {
        return slug;
      }

      counter++;
      slug = `${baseSlug}-${counter}`;
    }
  }

  private calculateReadTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
  }

  /**
   * Simple summary generator — extracts first ~160 chars.
   * In production, wire BullMQ here to generate AI summaries asynchronously.
   * The job would:
   *   1. Enqueue a "generate-summary" job with { blogId, content }
   *   2. Worker calls an LLM API to produce a summary
   *   3. Worker updates blog.summary via Prisma
   *   4. HTTP returns immediately (non-blocking)
   */
  private generateSummary(content: string): string {
    const plainText = content.replace(/[#*_~`>\[\]()]/g, '').trim();
    if (plainText.length <= 160) {
      return plainText;
    }
    return plainText.substring(0, 157) + '...';
  }
}
