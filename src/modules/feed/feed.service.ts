import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FeedService {
  constructor(private readonly prisma: PrismaService) {}

  async getFeed({
    userId,
    mode = 'following',
    offset = 0,
    limit = 15,
  }: {
    userId: string;
    mode?: 'following' | 'foryou';
    offset?: number;
    limit?: number;
  }) {
    let userFilter: { in: string[] } | undefined;

    if (mode === 'following') {
      const following = await this.prisma.follows.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });

      const followingIds = following.map((item) => item.followingId);
      if (followingIds.length === 0) {
        return { items: [], hasMore: false };
      }

      userFilter = { in: followingIds };
    }

    const takeCount = offset + limit + 1;

    const [reviews, mediaStatuses] = await Promise.all([
      this.prisma.review.findMany({
        where: userFilter ? { userId: userFilter } : undefined,
        include: {
          user: { select: { id: true, name: true, username: true, avatar: true } },
          media: { include: { movieDetails: true, bookDetails: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: takeCount,
      }),
      this.prisma.mediaUser.findMany({
        where: userFilter ? { userId: userFilter } : undefined,
        include: {
          user: { select: { id: true, name: true, username: true, avatar: true } },
          media: { include: { movieDetails: true, bookDetails: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: takeCount,
      }),
    ]);

    const reviewActivities = reviews.map((review) => ({
      id: `review-${review.id}`,
      type: 'REVIEW',
      createdAt: review.createdAt,
      user: review.user,
      media: review.media,
      review: {
        id: review.id,
        rating: review.rating,
        content: review.content,
      },
    }));

    const statusActivities = mediaStatuses.map((mediaStatus) => ({
      id: `status-${mediaStatus.id}`,
      type: 'MEDIA_STATUS',
      createdAt: mediaStatus.createdAt,
      user: mediaStatus.user,
      media: mediaStatus.media,
      status: mediaStatus.status,
    }));

    const merged = [...reviewActivities, ...statusActivities].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const items = merged.slice(offset, offset + limit);
    const hasMore = merged.length > offset + limit;

    return { items, hasMore };
  }
}
