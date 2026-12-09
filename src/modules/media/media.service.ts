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
}

