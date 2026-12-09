import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FeedService {
  constructor(private readonly prisma: PrismaService) {}

  async getFeed(userId: string) {
    const following = await this.prisma.follows.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });

    const followingIds = following.map((item) => item.followingId);

    if (followingIds.length === 0) {
      return [];
    }

    const [reviews, mediaStatuses] = await Promise.all([
      this.prisma.review.findMany({
        where: { userId: { in: followingIds } },
        include: {
          user: { select: { id: true, name: true } },
          media: { include: { movieDetails: true, bookDetails: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      this.prisma.mediaUser.findMany({
        where: { userId: { in: followingIds } },
        include: {
          user: { select: { id: true, name: true } },
          media: { include: { movieDetails: true, bookDetails: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 30,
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

    return [...reviewActivities, ...statusActivities]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 40);
  }
}

