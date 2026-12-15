import { BadRequestException, Injectable } from '@nestjs/common';
import { MediaType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class MediaService {
  constructor(private readonly prisma: PrismaService) {}

  async getMediaById(id: string) {
    const media = await this.prisma.media.findUnique({
      where: { id },
      include: {
        movieDetails: true,
        bookDetails: true,
      },
    });

    if (!media) {
      throw new BadRequestException('Mídia não encontrada');
    }

    return media;
  }

  async getAllMedias({ type }: { type?: MediaType }) {
    return this.prisma.media.findMany({
      where: {
        ...(type && { type }),
      },
      include: {
        movieDetails: true,
        bookDetails: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getTrendingMedias() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    let medias = await this.prisma.media.findMany({
      where: {
        OR: [
          { reviews: { some: { createdAt: { gte: sevenDaysAgo } } } },
          { users: { some: { createdAt: { gte: sevenDaysAgo } } } },
        ],
      },
      include: {
        movieDetails: true,
        bookDetails: true,
        reviews: { select: { rating: true } },
        _count: { select: { reviews: true, users: true } },
      },
      orderBy: [
        { reviews: { _count: 'desc' } },
        { users: { _count: 'desc' } },
      ],
      take: 3,
    });

    if (medias.length < 3) {
      medias = await this.prisma.media.findMany({
        include: {
          movieDetails: true,
          bookDetails: true,
          reviews: { select: { rating: true } },
          _count: { select: { reviews: true, users: true } },
        },
        orderBy: [
          { reviews: { _count: 'desc' } },
          { users: { _count: 'desc' } },
          { createdAt: 'desc' },
        ],
        take: 3,
      });
    }

    return medias.map((media) => {
      const total = media.reviews.length;
      const avg =
        total > 0
          ? media.reviews.reduce((sum, r) => sum + r.rating, 0) / total
          : 0;

      return {
        id: media.id,
        type: media.type,
        title: media.title,
        externalId:
          media.type === 'BOOK'
            ? media.bookDetails?.googleBooksId
            : media.movieDetails?.tmdbId,
        subtitle:
          media.type === 'BOOK'
            ? media.bookDetails?.authors?.[0] || 'Livro'
            : 'Filme',
        averageRating: Number(avg.toFixed(1)),
      };
    });
  }
}

