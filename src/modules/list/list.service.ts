import { BadRequestException, Injectable } from '@nestjs/common';
import { ListVisibility } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

const MEDIA_INCLUDE = {
  movieDetails: true,
  bookDetails: true,
  reviews: {
    select: { rating: true },
  },
};

@Injectable()
export class ListService {
  constructor(private readonly prisma: PrismaService) {}

  async createList(
    userId: string,
    data: {
      name: string;
      description?: string;
      visibility?: ListVisibility;
    },
  ) {
    const { name, description, visibility = 'PUBLIC' } = data;

    if (!name || name.trim() === '') {
      throw new BadRequestException('Nome da lista é obrigatório');
    }

    return this.prisma.list.create({
      data: {
        userId,
        name: name.trim(),
        description: description?.trim() || null,
        visibility,
      },
    });
  }

  async getMyLists(userId: string) {
    return this.prisma.list.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            media: { include: MEDIA_INCLUDE },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPublicUserLists(userId: string) {
    return this.prisma.list.findMany({
      where: {
        userId,
        visibility: 'PUBLIC',
      },
      include: {
        items: {
          include: {
            media: { include: MEDIA_INCLUDE },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateList({
    userId,
    listId,
    name,
    description,
    visibility,
  }: {
    userId: string;
    listId: string;
    name?: string;
    description?: string;
    visibility?: ListVisibility;
  }) {
    const list = await this.prisma.list.findUnique({ where: { id: listId } });

    if (!list) {
      throw new BadRequestException('Lista não encontrada');
    }

    if (list.userId !== userId) {
      throw new BadRequestException('Você não pode editar essa lista');
    }

    const data: {
      name?: string;
      description?: string | null;
      visibility?: ListVisibility;
    } = {};

    if (name !== undefined) {
      if (!name || name.trim() === '') {
        throw new BadRequestException('Nome da lista não pode ser vazio');
      }
      data.name = name.trim();
    }

    if (description !== undefined) {
      data.description = description?.trim() || null;
    }

    if (visibility !== undefined) {
      if (!['PUBLIC', 'PRIVATE'].includes(visibility)) {
        throw new BadRequestException('Visibilidade inválida');
      }
      data.visibility = visibility;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Informe algum campo para atualizar');
    }

    return this.prisma.list.update({
      where: { id: listId },
      data,
    });
  }

  async deleteList({ userId, listId }: { userId: string; listId: string }) {
    const list = await this.prisma.list.findUnique({ where: { id: listId } });

    if (!list) {
      throw new BadRequestException('Lista não encontrada');
    }

    if (list.userId !== userId) {
      throw new BadRequestException('Você não pode deletar essa lista');
    }

    await this.prisma.list.delete({ where: { id: listId } });

    return {
      message: 'Lista deletada com sucesso',
    };
  }

  async addMediaToList(userId: string, listId: string, mediaId: string) {
    const list = await this.prisma.list.findUnique({ where: { id: listId } });

    if (!list) {
      throw new BadRequestException('Lista não encontrada');
    }

    if (list.userId !== userId) {
      throw new BadRequestException('Você não pode alterar essa lista');
    }

    const media = await this.prisma.media.findUnique({ where: { id: mediaId } });

    if (!media) {
      throw new BadRequestException('Mídia não encontrada');
    }

    return this.prisma.listItem.create({
      data: { listId, mediaId },
      include: {
        media: { include: MEDIA_INCLUDE },
      },
    });
  }

  async removeMediaFromList(userId: string, listId: string, mediaId: string) {
    const list = await this.prisma.list.findUnique({ where: { id: listId } });

    if (!list) {
      throw new BadRequestException('Lista não encontrada');
    }

    if (list.userId !== userId) {
      throw new BadRequestException('Você não pode alterar essa lista');
    }

    return this.prisma.listItem.delete({
      where: {
        listId_mediaId: { listId, mediaId },
      },
    });
  }
}

