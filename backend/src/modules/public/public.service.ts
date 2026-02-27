import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface FeedQuery {
  cursor?: string;
  limit?: number;
  sort?: 'recent' | 'trending';
}

export interface FeedResult {
  blogs: FeedBlog[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface FeedBlog {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  estimatedReadTime: number;
  viewCount: number;
  createdAt: Date;
  author: {
    id: string;
    username: string;
  };
  _count: {
    likes: number;
    comments: number;
  };
}

@Injectable()
export class PublicService {
  constructor(private prisma: PrismaService) {}

  /**
   * Optimized paginated feed query.
   * - Uses cursor-based pagination (avoids OFFSET performance degradation at scale)
   * - Single query with include for author + _count (no N+1)
   * - Supports sorting by recency or trending score
   */
  async getFeed(query: FeedQuery): Promise<FeedResult> {
    const limit = Math.min(query.limit || 20, 50);
    const sort = query.sort || 'recent';

    const orderBy =
      sort === 'trending'
        ? [{ viewCount: 'desc' as const }, { createdAt: 'desc' as const }]
        : [{ createdAt: 'desc' as const }];

    const blogs = await this.prisma.blog.findMany({
      where: { published: true },
      orderBy,
      take: limit + 1, // Fetch one extra to determine hasMore
      ...(query.cursor
        ? {
            cursor: { id: query.cursor },
            skip: 1, // Skip the cursor record itself
          }
        : {}),
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        estimatedReadTime: true,
        viewCount: true,
        createdAt: true,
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

    const hasMore = blogs.length > limit;
    const resultBlogs = hasMore ? blogs.slice(0, limit) : blogs;
    const nextCursor = hasMore ? resultBlogs[resultBlogs.length - 1]?.id ?? null : null;

    return {
      blogs: resultBlogs,
      nextCursor,
      hasMore,
    };
  }

  async getBlogBySlug(slug: string, userId?: string) {
    const blog = await this.prisma.blog.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        summary: true,
        estimatedReadTime: true,
        viewCount: true,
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
        comments: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          select: {
            id: true,
            body: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
      },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    // Increment view count asynchronously (fire-and-forget, non-blocking)
    void this.prisma.blog.update({
      where: { id: blog.id },
      data: { viewCount: { increment: 1 } },
    });

    // Check if user has liked this blog
    let userHasLiked = false;
    if (userId) {
      const like = await this.prisma.like.findUnique({
        where: { userId_blogId: { userId, blogId: blog.id } },
        select: { id: true },
      });
      userHasLiked = !!like;
    }

    return {
      ...blog,
      userHasLiked,
    };
  }
}
