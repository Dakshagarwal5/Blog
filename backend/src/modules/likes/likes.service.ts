import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface ToggleResult {
  liked: boolean;
  likeCount: number;
}

@Injectable()
export class LikesService {
  constructor(private prisma: PrismaService) {}

  async toggle(userId: string, blogId: string): Promise<ToggleResult> {
    const existing = await this.prisma.like.findUnique({
      where: {
        userId_blogId: { userId, blogId },
      },
    });

    if (existing) {
      await this.prisma.like.delete({
        where: { id: existing.id },
      });
    } else {
      await this.prisma.like.create({
        data: { userId, blogId },
      });
    }

    const likeCount = await this.prisma.like.count({
      where: { blogId },
    });

    return {
      liked: !existing,
      likeCount,
    };
  }

  async hasUserLiked(userId: string, blogId: string): Promise<boolean> {
    const like = await this.prisma.like.findUnique({
      where: {
        userId_blogId: { userId, blogId },
      },
      select: { id: true },
    });
    return !!like;
  }

  async getLikeCount(blogId: string): Promise<number> {
    return this.prisma.like.count({ where: { blogId } });
  }
}
