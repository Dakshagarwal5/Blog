import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OwnershipGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as { sub: string } | undefined;
    const blogId = request.params.id as string | undefined;

    if (!user || !blogId) {
      throw new ForbiddenException('Access denied');
    }

    const blog = await this.prisma.blog.findUnique({
      where: { id: blogId },
      select: { authorId: true },
    });

    if (!blog) {
      throw new ForbiddenException('Blog not found');
    }

    if (blog.authorId !== user.sub) {
      throw new ForbiddenException('You do not own this resource');
    }

    return true;
  }
}
