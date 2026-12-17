import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MovieService } from '../movie/movie.service';

@Injectable()
export class ReviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly movieService: MovieService,
  ) {}

  private validateRating(rating: number): number {
    const numericRating = Number(rating);

    if (Number.isNaN(numericRating)) {
      throw new BadRequestException('Nota inválida');
    }

    if (numericRating < 0 || numericRating > 5) {
      throw new BadRequestException('Nota deve ser entre 0 e 5');
    }

    if (Math.round(numericRating * 4) !== numericRating * 4) {
      throw new BadRequestException(
        'Nota deve ser em intervalos de 0,25 (ex: 3,25, 4,5)',
      );
    }

    return numericRating;
  }

  async createReview({
    userId,
    tmdbId,
    mediaId,
    rating,
    content,
  }: {
    userId: string;
    tmdbId?: number;
    mediaId?: string;
    rating: number;
    content?: string;
  }) {
    const numericRating = this.validateRating(rating);
    const normalizedContent = content?.trim() || '';

    let finalMediaId = mediaId;

    if (!finalMediaId && tmdbId) {
      const movie = await this.movieService.ensureMovieExists(Number(tmdbId));
      finalMediaId = movie.id;
    }

    if (!finalMediaId) {
      throw new BadRequestException('Informe o mediaId ou tmdbId');
    }

    const alreadyReviewed = await this.prisma.review.findFirst({
      where: {
        userId,
        mediaId: finalMediaId,
      },
    });

    if (alreadyReviewed) {
      throw new BadRequestException('Você já avaliou essa mídia');
    }

    return this.prisma.review.create({
      data: {
        userId,
        mediaId: finalMediaId,
        rating: numericRating,
        content: normalizedContent,
      },
      include: {
        media: {
          include: {
            movieDetails: true,
            bookDetails: true,
          },
        },
      },
    });
  }

  async getMyReviews(userId: string) {
    return this.prisma.review.findMany({
      where: { userId },
      include: {
        media: {
          include: {
            movieDetails: true,
            bookDetails: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserReviews(userId: string) {
    return this.getMyReviews(userId);
  }

  async updateReview({
    reviewId,
    userId,
    rating,
    content,
  }: {
    reviewId: string;
    userId: string;
    rating?: number;
    content?: string;
  }) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new BadRequestException('Review não encontrada');
    }

    if (review.userId !== userId) {
      throw new BadRequestException('Você não pode editar essa review');
    }

    const data: { rating?: number; content?: string } = {};

    if (rating !== undefined) {
      data.rating = this.validateRating(rating);
    }

    if (content !== undefined) {
      data.content = content.trim();
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Informe ao menos um campo para atualizar');
    }

    return this.prisma.review.update({
      where: { id: reviewId },
      data,
      include: {
        media: {
          include: {
            movieDetails: true,
            bookDetails: true,
          },
        },
      },
    });
  }

  async deleteReview({
    reviewId,
    userId,
  }: {
    reviewId: string;
    userId: string;
  }) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new BadRequestException('Review não encontrada');
    }

    if (review.userId !== userId) {
      throw new BadRequestException('Você não pode deletar essa review');
    }

    await this.prisma.review.delete({
      where: { id: reviewId },
    });

    return {
      message: 'Review deletada com sucesso',
    };
  }

  async toggleLike({
    reviewId,
    userId,
  }: {
    reviewId: string;
    userId: string;
  }) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
      include: {
        media: { select: { title: true } },
      },
    });

    if (!review) {
      throw new BadRequestException('Review não encontrada');
    }

    const existing = await this.prisma.reviewLike.findUnique({
      where: {
        userId_reviewId: { userId, reviewId },
      },
    });

    if (existing) {
      await this.prisma.reviewLike.delete({
        where: { id: existing.id },
      });
    } else {
      await this.prisma.reviewLike.create({
        data: { userId, reviewId },
      });

      if (review.userId !== userId) {
        const actor = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { name: true },
        });

        await this.prisma.notification.create({
          data: {
            userId: review.userId,
            actorId: userId,
            type: 'REVIEW_LIKE',
            message: `${actor?.name || 'Alguém'} curtiu sua avaliação de "${review.media?.title || 'uma obra'}"`,
          },
        });
      }
    }

    const likesCount = await this.prisma.reviewLike.count({
      where: { reviewId },
    });

    return {
      liked: !existing,
      likesCount,
    };
  }
}

