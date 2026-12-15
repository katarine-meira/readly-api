import { BadRequestException, Injectable } from '@nestjs/common';
import { MediaType, MediaUserStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

const MOVIE_STATUSES: MediaUserStatus[] = ['WATCHED', 'WATCHLIST', 'FAVORITE'];
const BOOK_STATUSES: MediaUserStatus[] = [
  'READ',
  'READING',
  'WANT_TO_READ',
  'FAVORITE',
];

const MOVIE_EXCLUSIVE_STATUSES: MediaUserStatus[] = ['WATCHED', 'WATCHLIST'];
const BOOK_EXCLUSIVE_STATUSES: MediaUserStatus[] = [
  'READ',
  'READING',
  'WANT_TO_READ',
];

@Injectable()
export class MediaUserService {
  constructor(private readonly prisma: PrismaService) {}

  private validateStatusByMediaType(
    mediaType: MediaType,
    status: MediaUserStatus,
  ) {
    if (mediaType === 'MOVIE' && !MOVIE_STATUSES.includes(status)) {
      throw new BadRequestException('Status inválido para filme');
    }

    if (mediaType === 'BOOK' && !BOOK_STATUSES.includes(status)) {
      throw new BadRequestException('Status inválido para livro');
    }
  }

  async addMediaUserStatus({
    userId,
    mediaId,
    status,
  }: {
    userId: string;
    mediaId: string;
    status: MediaUserStatus;
  }) {
    if (!mediaId || !status) {
      throw new BadRequestException('mediaId e status são obrigatórios');
    }

    const media = await this.prisma.media.findUnique({
      where: { id: mediaId },
      include: { movieDetails: true, bookDetails: true },
    });

    if (!media) {
      throw new BadRequestException('Mídia não encontrada');
    }

    this.validateStatusByMediaType(media.type, status);

    const alreadyExists = await this.prisma.mediaUser.findUnique({
      where: {
        userId_mediaId_status: { userId, mediaId, status },
      },
    });

    if (alreadyExists) {
      return alreadyExists;
    }

    if (media.type === 'MOVIE' && MOVIE_EXCLUSIVE_STATUSES.includes(status)) {
      await this.prisma.mediaUser.deleteMany({
        where: {
          userId,
          mediaId,
          status: { in: MOVIE_EXCLUSIVE_STATUSES },
        },
      });
    }

    if (media.type === 'BOOK' && BOOK_EXCLUSIVE_STATUSES.includes(status)) {
      await this.prisma.mediaUser.deleteMany({
        where: {
          userId,
          mediaId,
          status: { in: BOOK_EXCLUSIVE_STATUSES },
        },
      });
    }

    return this.prisma.mediaUser.create({
      data: { userId, mediaId, status },
      include: {
        media: {
          include: {
            movieDetails: true,
            bookDetails: true,
            reviews: {
              select: { rating: true },
            },
          },
        },
      },
    });
  }

  async removeMediaUserStatus({
    userId,
    mediaId,
    status,
  }: {
    userId: string;
    mediaId: string;
    status: MediaUserStatus;
  }) {
    const relation = await this.prisma.mediaUser.findUnique({
      where: {
        userId_mediaId_status: { userId, mediaId, status },
      },
    });

    if (!relation) {
      throw new BadRequestException('Esse status não existe para essa mídia');
    }

    await this.prisma.mediaUser.delete({
      where: {
        userId_mediaId_status: { userId, mediaId, status },
      },
    });

    return {
      message: 'Status removido com sucesso',
    };
  }

  async getMyMediaStatuses({
    userId,
    status,
    type,
  }: {
    userId: string;
    status?: MediaUserStatus;
    type?: MediaType;
  }) {
    return this.prisma.mediaUser.findMany({
      where: {
        userId,
        ...(status && { status }),
        ...(type && {
          media: { type },
        }),
      },
      include: {
        media: {
          include: {
            movieDetails: true,
            bookDetails: true,
            reviews: {
              select: { rating: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

