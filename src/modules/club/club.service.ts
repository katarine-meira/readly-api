import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ClubType,
  ClubVisibility,
  MediaUserStatus,
} from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { BookService } from '../book/book.service';
import { MovieService } from '../movie/movie.service';

const DEFAULT_BOOK_CATEGORIES = [
  'Enredo',
  'Personagens',
  'Desenvolvimento',
  'Escrita',
  'Criatividade',
];

const DEFAULT_MOVIE_CATEGORIES = [
  'Roteiro',
  'Atuação',
  'Direção',
  'Fotografia',
  'Trilha Sonora',
];

@Injectable()
export class ClubService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookService: BookService,
    private readonly movieService: MovieService,
  ) {}

  private validateQuarterRating(rating: number, label = 'Nota'): number {
    const num = Number(rating);
    if (Number.isNaN(num) || num < 0 || num > 5) {
      throw new BadRequestException(`${label} deve ser entre 0 e 5`);
    }
    if (Math.round(num * 4) !== num * 4) {
      throw new BadRequestException(
        `${label} deve ser em intervalos de 0,25`,
      );
    }
    return num;
  }

  private async ensureMember(clubId: string, userId: string) {
    const member = await this.prisma.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId } },
    });
    if (!member) {
      throw new ForbiddenException('Você não é integrante deste clube');
    }
    return member;
  }

  private async ensureModerator(clubId: string, userId: string) {
    const club = await this.prisma.club.findUnique({
      where: { id: clubId },
    });
    if (!club) {
      throw new NotFoundException('Clube não encontrado');
    }
    if (club.moderatorId !== userId) {
      throw new ForbiddenException(
        'Apenas o moderador pode realizar esta ação',
      );
    }
    return club;
  }

  private generateInviteCode(): string {
    return randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  }

  private computeExpectedEnd(startDate: Date, durationDays: number): Date {
    const end = new Date(startDate);
    end.setDate(end.getDate() + durationDays);
    return end;
  }

  async getMyClubs(userId: string) {
    const memberships = await this.prisma.clubMember.findMany({
      where: { userId },
      include: {
        club: {
          include: {
            moderator: {
              select: { id: true, name: true, username: true, avatar: true },
            },
            _count: {
              select: { members: true, cycles: true, chats: true },
            },
            cycles: {
              where: { status: 'ACTIVE' },
              include: {
                media: {
                  include: { bookDetails: true, movieDetails: true },
                },
              },
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });

    return memberships.map((m) => ({
      ...m.club,
      myRole: m.role,
    }));
  }

  async createClub(
    userId: string,
    data: {
      name: string;
      description?: string;
      type: ClubType;
      visibility?: ClubVisibility;
      evaluationCategories?: string[];
    },
  ) {
    if (!data.name?.trim()) {
      throw new BadRequestException('Nome do clube é obrigatório');
    }
    if (!['BOOK', 'MOVIE'].includes(data.type)) {
      throw new BadRequestException('Tipo de clube inválido');
    }
    if (data.visibility === 'PUBLIC') {
      throw new BadRequestException(
        'Clubes públicos estarão disponíveis em breve. Crie um clube privado.',
      );
    }

    const categories =
      data.evaluationCategories && data.evaluationCategories.length > 0
        ? data.evaluationCategories.map((c) => c.trim()).filter(Boolean)
        : data.type === 'BOOK'
          ? DEFAULT_BOOK_CATEGORIES
          : DEFAULT_MOVIE_CATEGORIES;

    return this.prisma.club.create({
      data: {
        name: data.name.trim(),
        description: data.description?.trim() || null,
        type: data.type,
        visibility: 'PRIVATE',
        inviteCode: this.generateInviteCode(),
        moderatorId: userId,
        evaluationCategories: categories,
        members: {
          create: {
            userId,
            role: 'MODERATOR',
          },
        },
        chats: {
          create: {
            name: 'Geral',
            emoji: '💬',
            description: 'Chat principal do clube',
            isDefault: true,
          },
        },
      },
      include: {
        moderator: {
          select: { id: true, name: true, username: true, avatar: true },
        },
        members: true,
        chats: true,
      },
    });
  }

  async joinByInvite(userId: string, inviteToken: string) {
    const club = await this.prisma.club.findUnique({
      where: { inviteToken },
    });

    if (!club) {
      throw new NotFoundException('Convite inválido ou expirado');
    }

    const existing = await this.prisma.clubMember.findUnique({
      where: { clubId_userId: { clubId: club.id, userId } },
    });

    if (!existing) {
      await this.prisma.clubMember.create({
        data: {
          clubId: club.id,
          userId,
          role: 'MEMBER',
        },
      });
    }

    return { clubId: club.id, name: club.name };
  }

  async joinByCode(userId: string, code: string) {
    const cleanCode = code?.trim().toUpperCase();
    if (!cleanCode) {
      throw new BadRequestException('Informe o código do clube');
    }

    const club = await this.prisma.club.findUnique({
      where: { inviteCode: cleanCode },
    });

    if (!club) {
      throw new NotFoundException('Código de clube inválido');
    }

    const existing = await this.prisma.clubMember.findUnique({
      where: { clubId_userId: { clubId: club.id, userId } },
    });

    if (!existing) {
      await this.prisma.clubMember.create({
        data: {
          clubId: club.id,
          userId,
          role: 'MEMBER',
        },
      });
    }

    return { clubId: club.id, name: club.name };
  }

  async getClubDetails(clubId: string, userId: string) {
    const membership = await this.ensureMember(clubId, userId);

    const club = await this.prisma.club.findUnique({
      where: { id: clubId },
      include: {
        moderator: {
          select: { id: true, name: true, username: true, avatar: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, username: true, avatar: true },
            },
          },
          orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
        },
        chats: {
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        },
        cycles: {
          include: {
            media: {
              include: { bookDetails: true, movieDetails: true },
            },
            milestones: {
              orderBy: [{ order: 'asc' }, { expectedDate: 'asc' }],
            },
            evaluations: {
              include: {
                user: {
                  select: { id: true, name: true, username: true, avatar: true },
                },
              },
              orderBy: { createdAt: 'desc' },
            },
          },
          orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        },
      },
    });

    if (!club) {
      throw new NotFoundException('Clube não encontrado');
    }

    const mediaIds = club.cycles.map((c) => c.mediaId);
    const [myStatuses, myReviews] = mediaIds.length
      ? await Promise.all([
          this.prisma.mediaUser.findMany({
            where: { userId, mediaId: { in: mediaIds } },
          }),
          this.prisma.review.findMany({
            where: { userId, mediaId: { in: mediaIds } },
            select: { mediaId: true, rating: true, content: true },
          }),
        ])
      : [[], []];

    const now = new Date();

    // Sincroniza estante READING para ciclos de livro ativos cuja data de início já chegou
    if (club.type === 'BOOK') {
      for (const cycle of club.cycles) {
        if (cycle.status === 'ACTIVE' && now >= new Date(cycle.startDate)) {
          const existing = myStatuses.filter((s) => s.mediaId === cycle.mediaId);
          const hasReadOrReading = existing.some(
            (s) => s.status === 'READ' || s.status === 'READING',
          );
          if (!hasReadOrReading) {
            await this.prisma.mediaUser.deleteMany({
              where: {
                userId,
                mediaId: cycle.mediaId,
                status: 'WANT_TO_READ',
              },
            });
            const created = await this.prisma.mediaUser.create({
              data: { userId, mediaId: cycle.mediaId, status: 'READING' },
            });
            myStatuses.push(created);
          }
        }
      }
    }

    const enrichedCycles = club.cycles.map((cycle) => {
      const evals = cycle.evaluations;
      const evalCount = evals.length;

      const averageOverall =
        evalCount > 0
          ? Number(
              (
                evals.reduce((sum, e) => sum + e.overallRating, 0) / evalCount
              ).toFixed(2),
            )
          : 0;

      const categoryAverages: Record<string, number> = {};
      for (const cat of cycle.evaluationCategories) {
        const scores = evals
          .map((e) => (e.categoryScores as Record<string, number> | null)?.[cat])
          .filter((v): v is number => typeof v === 'number');
        if (scores.length > 0) {
          categoryAverages[cat] = Number(
            (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2),
          );
        }
      }

      const catValues = Object.values(categoryAverages);
      const averageCategoriesOverall =
        catValues.length > 0
          ? Number(
              (
                catValues.reduce((a, b) => a + b, 0) / catValues.length
              ).toFixed(2),
            )
          : 0;

      const myStatusesForMedia = myStatuses
        .filter((s) => s.mediaId === cycle.mediaId)
        .map((s) => s.status);

      const myIndividualReview =
        myReviews.find((r) => r.mediaId === cycle.mediaId) || null;

      return {
        ...cycle,
        hasStarted: now >= new Date(cycle.startDate),
        deadlineReached:
          cycle.status === 'ACTIVE' && now >= new Date(cycle.expectedEndDate),
        myStatuses: myStatusesForMedia,
        myIndividualReview,
        stats: {
          evaluationsCount: evalCount,
          averageOverall,
          categoryAverages,
          averageCategoriesOverall,
        },
      };
    });

    return {
      ...club,
      inviteToken:
        membership.role === 'MODERATOR' ? club.inviteToken : undefined,
      inviteCode: membership.role === 'MODERATOR' ? club.inviteCode : undefined,
      myRole: membership.role,
      cycles: enrichedCycles,
    };
  }

  async updateClub(
    clubId: string,
    userId: string,
    data: {
      name?: string;
      description?: string;
      visibility?: ClubVisibility;
      evaluationCategories?: string[];
    },
  ) {
    await this.ensureModerator(clubId, userId);

    if (data.visibility === 'PUBLIC') {
      throw new BadRequestException(
        'Clubes públicos ainda não estão disponíveis.',
      );
    }

    return this.prisma.club.update({
      where: { id: clubId },
      data: {
        ...(data.name !== undefined && { name: data.name.trim() }),
        ...(data.description !== undefined && {
          description: data.description?.trim() || null,
        }),
        ...(data.evaluationCategories !== undefined && {
          evaluationCategories: data.evaluationCategories
            .map((c) => c.trim())
            .filter(Boolean),
        }),
      },
    });
  }

  async addMember(
    clubId: string,
    userId: string,
    data: { userId?: string; username?: string },
  ) {
    await this.ensureModerator(clubId, userId);

    let targetUserId = data.userId;

    if (!targetUserId && data.username) {
      const cleanUsername = data.username.trim().replace(/^@+/, '').toLowerCase();
      const targetUser = await this.prisma.user.findUnique({
        where: { username: cleanUsername },
      });
      if (!targetUser) {
        throw new NotFoundException('Usuário não encontrado');
      }
      targetUserId = targetUser.id;
    }

    if (!targetUserId) {
      throw new BadRequestException('Informe o usuário para adicionar');
    }

    const exists = await this.prisma.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: targetUserId } },
    });
    if (exists) {
      throw new BadRequestException('Usuário já faz parte do clube');
    }

    const member = await this.prisma.clubMember.create({
      data: {
        clubId,
        userId: targetUserId,
        role: 'MEMBER',
      },
      include: {
        user: {
          select: { id: true, name: true, username: true, avatar: true },
        },
      },
    });

    const [club, moderator] = await Promise.all([
      this.prisma.club.findUnique({ where: { id: clubId }, select: { name: true } }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
    ]);

    await this.prisma.notification.create({
      data: {
        userId: targetUserId,
        actorId: userId,
        type: 'CLUB_ADD',
        message: `${moderator?.name || 'Alguém'} adicionou você ao clube "${club?.name || 'Clube'}"`,
      },
    });

    return member;
  }

  async removeMember(clubId: string, userId: string, memberUserId: string) {
    const club = await this.ensureModerator(clubId, userId);

    if (club.moderatorId === memberUserId) {
      throw new BadRequestException('O moderador não pode ser removido');
    }

    await this.prisma.clubMember.delete({
      where: { clubId_userId: { clubId, userId: memberUserId } },
    });

    return { message: 'Integrante removido' };
  }

  async regenerateInvite(clubId: string, userId: string) {
    await this.ensureModerator(clubId, userId);

    return this.prisma.club.update({
      where: { id: clubId },
      data: {
        inviteToken: randomUUID(),
        inviteCode: this.generateInviteCode(),
      },
      select: { inviteToken: true, inviteCode: true },
    });
  }

  async createChat(
    clubId: string,
    userId: string,
    data: { name: string; emoji?: string; description?: string },
  ) {
    await this.ensureMember(clubId, userId);

    if (!data.name?.trim()) {
      throw new BadRequestException('Nome do chat é obrigatório');
    }

    return this.prisma.clubChat.create({
      data: {
        clubId,
        name: data.name.trim(),
        emoji: data.emoji?.trim() || '💬',
        description: data.description?.trim() || null,
      },
    });
  }

  async getChatDetails(clubId: string, chatId: string, userId: string) {
    await this.ensureMember(clubId, userId);

    const chat = await this.prisma.clubChat.findFirst({
      where: { id: chatId, clubId },
      include: {
        messages: {
          include: {
            user: {
              select: { id: true, name: true, username: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        polls: {
          include: {
            user: {
              select: { id: true, name: true, username: true },
            },
            options: {
              include: {
                media: {
                  include: { bookDetails: true, movieDetails: true },
                },
                votes: {
                  select: { userId: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!chat) {
      throw new NotFoundException('Chat não encontrado');
    }

    const formattedPolls = chat.polls.map((poll) => {
      const totalVotes = poll.options.reduce(
        (sum, opt) => sum + opt.votes.length,
        0,
      );

      return {
        id: poll.id,
        question: poll.question,
        createdAt: poll.createdAt,
        user: poll.user,
        totalVotes,
        options: poll.options.map((opt) => ({
          id: opt.id,
          label: opt.label,
          media: opt.media,
          votesCount: opt.votes.length,
          votedByMe: opt.votes.some((v) => v.userId === userId),
        })),
      };
    });

    return {
      ...chat,
      polls: formattedPolls,
    };
  }

  async deleteChat(clubId: string, chatId: string, userId: string) {
    await this.ensureMember(clubId, userId);

    const chat = await this.prisma.clubChat.findFirst({
      where: { id: chatId, clubId },
    });

    if (!chat) {
      throw new NotFoundException('Chat não encontrado');
    }

    if (chat.isDefault) {
      throw new BadRequestException('O chat Geral não pode ser excluído');
    }

    await this.prisma.clubChat.delete({ where: { id: chatId } });
    return { success: true };
  }

  async sendMessage(
    clubId: string,
    chatId: string,
    userId: string,
    data: { content: string; hasSpoiler?: boolean },
  ) {
    await this.ensureMember(clubId, userId);

    if (!data.content?.trim()) {
      throw new BadRequestException('Mensagem não pode ser vazia');
    }

    const chat = await this.prisma.clubChat.findFirst({
      where: { id: chatId, clubId },
    });
    if (!chat) {
      throw new NotFoundException('Chat não encontrado');
    }

    return this.prisma.clubMessage.create({
      data: {
        chatId,
        userId,
        content: data.content.trim(),
        hasSpoiler: Boolean(data.hasSpoiler),
      },
      include: {
        user: {
          select: { id: true, name: true, username: true, avatar: true },
        },
      },
    });
  }

  async createPoll(
    clubId: string,
    chatId: string,
    userId: string,
    data: {
      question: string;
      options: { label: string; externalId?: string }[];
    },
  ) {
    await this.ensureMember(clubId, userId);

    if (!data.question?.trim()) {
      throw new BadRequestException('Pergunta da enquete é obrigatória');
    }
    if (!data.options || data.options.length < 2) {
      throw new BadRequestException('Informe pelo menos 2 opções na enquete');
    }

    const club = await this.prisma.club.findUnique({ where: { id: clubId } });
    if (!club) {
      throw new NotFoundException('Clube não encontrado');
    }

    const resolvedOptions: { label: string; mediaId?: string }[] = [];

    for (const opt of data.options) {
      if (!opt.label?.trim()) continue;
      let mediaId: string | undefined;

      if (opt.externalId) {
        try {
          const media =
            club.type === 'BOOK'
              ? await this.bookService.ensureBookExists(String(opt.externalId))
              : await this.movieService.ensureMovieExists(Number(opt.externalId));
          mediaId = media.id;
        } catch {
          // Caso a API externa falhe ou atinja limite, mantém a opção com o título informado
        }
      }

      resolvedOptions.push({
        label: opt.label.trim(),
        mediaId,
      });
    }

    if (resolvedOptions.length < 2) {
      throw new BadRequestException('Informe pelo menos 2 opções válidas');
    }

    return this.prisma.clubPoll.create({
      data: {
        chatId,
        userId,
        question: data.question.trim(),
        options: {
          create: resolvedOptions,
        },
      },
      include: {
        options: {
          include: {
            media: { include: { bookDetails: true, movieDetails: true } },
          },
        },
      },
    });
  }

  async votePoll(
    clubId: string,
    pollId: string,
    userId: string,
    optionId: string,
  ) {
    await this.ensureMember(clubId, userId);

    const poll = await this.prisma.clubPoll.findFirst({
      where: { id: pollId, chat: { clubId } },
      include: { options: true },
    });

    if (!poll) {
      throw new NotFoundException('Enquete não encontrada');
    }

    const targetOption = poll.options.find((o) => o.id === optionId);
    if (!targetOption) {
      throw new BadRequestException('Opção inválida');
    }

    const optionIds = poll.options.map((o) => o.id);

    await this.prisma.clubPollVote.deleteMany({
      where: {
        userId,
        optionId: { in: optionIds },
      },
    });

    await this.prisma.clubPollVote.create({
      data: {
        optionId,
        userId,
      },
    });

    return { success: true };
  }

  async createCycle(
    clubId: string,
    userId: string,
    data: {
      externalId: string;
      startDate: string;
      durationDays?: number;
      expectedEndDate?: string;
      sessionDate?: string;
      evaluationCategories?: string[];
      milestones?: {
        title: string;
        description?: string;
        targetPart?: string;
        expectedDate?: string;
      }[];
    },
  ) {
    const club = await this.ensureModerator(clubId, userId);

    if (!data.externalId) {
      throw new BadRequestException('Selecione um livro ou filme');
    }

    const media =
      club.type === 'BOOK'
        ? await this.bookService.ensureBookExists(String(data.externalId))
        : await this.movieService.ensureMovieExists(Number(data.externalId));

    const startDate = data.startDate ? new Date(data.startDate) : new Date();
    const durationDays = Number(data.durationDays || 30);
    const expectedEndDate = data.expectedEndDate
      ? new Date(data.expectedEndDate)
      : this.computeExpectedEnd(startDate, durationDays);

    const previousCycle = await this.prisma.clubCycle.findFirst({
      where: { clubId },
      orderBy: { createdAt: 'desc' },
      select: { evaluationCategories: true, evaluationMode: true },
    });

    const categories =
      data.evaluationCategories && data.evaluationCategories.length > 0
        ? data.evaluationCategories.map((c) => c.trim()).filter(Boolean)
        : previousCycle?.evaluationCategories?.length
          ? previousCycle.evaluationCategories
          : club.evaluationCategories;

    const evaluationMode = previousCycle?.evaluationMode || 'OVERALL';

    const cycle = await this.prisma.clubCycle.create({
      data: {
        clubId,
        mediaId: media.id,
        startDate,
        durationDays,
        expectedEndDate,
        sessionDate:
          club.type === 'MOVIE' && data.sessionDate
            ? new Date(data.sessionDate)
            : null,
        evaluationMode,
        evaluationCategories: categories,
        milestones: data.milestones?.length
          ? {
              create: data.milestones
                .filter((m) => m.title?.trim())
                .map((m, idx) => ({
                  title: m.title.trim(),
                  description: m.description?.trim() || null,
                  targetPart: m.targetPart?.trim() || null,
                  expectedDate: m.expectedDate ? new Date(m.expectedDate) : null,
                  order: idx,
                })),
            }
          : undefined,
      },
      include: {
        media: { include: { bookDetails: true, movieDetails: true } },
        milestones: true,
      },
    });

    const members = await this.prisma.clubMember.findMany({
      where: { clubId },
      select: { userId: true },
    });

    const now = new Date();

    if (club.type === 'BOOK') {
      if (startDate <= now) {
        for (const m of members) {
          const existingStatuses = await this.prisma.mediaUser.findMany({
            where: {
              userId: m.userId,
              mediaId: media.id,
              status: { in: ['READ', 'READING', 'WANT_TO_READ'] },
            },
          });

          const hasReadOrReading = existingStatuses.some(
            (s) => s.status === 'READ' || s.status === 'READING',
          );

          if (!hasReadOrReading) {
            await this.prisma.mediaUser.deleteMany({
              where: {
                userId: m.userId,
                mediaId: media.id,
                status: 'WANT_TO_READ',
              },
            });
            await this.prisma.mediaUser.create({
              data: {
                userId: m.userId,
                mediaId: media.id,
                status: 'READING',
              },
            });
          }
        }
      }
    } else {
      for (const m of members) {
        const existingStatuses = await this.prisma.mediaUser.findMany({
          where: {
            userId: m.userId,
            mediaId: media.id,
            status: { in: ['WATCHED', 'WATCHLIST'] },
          },
        });

        if (existingStatuses.length === 0) {
          await this.prisma.mediaUser.create({
            data: {
              userId: m.userId,
              mediaId: media.id,
              status: 'WATCHLIST',
            },
          });
        }
      }
    }

    return cycle;
  }

  async updateCycle(
    clubId: string,
    cycleId: string,
    userId: string,
    data: {
      startDate?: string;
      durationDays?: number;
      expectedEndDate?: string;
      sessionDate?: string | null;
      evaluationMode?: 'OVERALL' | 'CATEGORIES';
      evaluationCategories?: string[];
    },
  ) {
    const club = await this.ensureModerator(clubId, userId);

    const existing = await this.prisma.clubCycle.findFirst({
      where: { id: cycleId, clubId },
    });
    if (!existing) {
      throw new NotFoundException('Ciclo não encontrado');
    }

    if (existing.status === 'CLOSED') {
      if (data.expectedEndDate) {
        const nextEnd = new Date(data.expectedEndDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (nextEnd <= today) {
          throw new BadRequestException(
            'A data de encerramento prevista deve ser no futuro',
          );
        }
      }

      return this.prisma.clubCycle.update({
        where: { id: cycleId },
        data: {
          ...(data.expectedEndDate && {
            expectedEndDate: new Date(data.expectedEndDate),
          }),
          ...(data.evaluationMode &&
            ['OVERALL', 'CATEGORIES'].includes(data.evaluationMode) && {
              evaluationMode: data.evaluationMode,
            }),
          ...(data.evaluationCategories !== undefined && {
            evaluationCategories: data.evaluationCategories
              .map((c) => c.trim())
              .filter(Boolean),
          }),
        },
      });
    }

    const startDate = data.startDate
      ? new Date(data.startDate)
      : existing.startDate;
    const durationDays =
      data.durationDays !== undefined
        ? Number(data.durationDays)
        : existing.durationDays;

    let expectedEndDate = existing.expectedEndDate;
    if (data.expectedEndDate) {
      expectedEndDate = new Date(data.expectedEndDate);
    } else if (data.startDate || data.durationDays !== undefined) {
      expectedEndDate = this.computeExpectedEnd(startDate, durationDays);
    }

    return this.prisma.clubCycle.update({
      where: { id: cycleId },
      data: {
        startDate,
        durationDays,
        expectedEndDate,
        ...(club.type === 'MOVIE' &&
          data.sessionDate !== undefined && {
            sessionDate: data.sessionDate ? new Date(data.sessionDate) : null,
          }),
        ...(data.evaluationMode &&
          ['OVERALL', 'CATEGORIES'].includes(data.evaluationMode) && {
            evaluationMode: data.evaluationMode,
          }),
        ...(data.evaluationCategories !== undefined && {
          evaluationCategories: data.evaluationCategories
            .map((c) => c.trim())
            .filter(Boolean),
        }),
      },
    });
  }

  async deleteCycle(clubId: string, cycleId: string, userId: string) {
    await this.ensureModerator(clubId, userId);

    const existing = await this.prisma.clubCycle.findFirst({
      where: { id: cycleId, clubId },
    });
    if (!existing) {
      throw new NotFoundException('Ciclo não encontrado');
    }

    await this.prisma.clubCycle.delete({ where: { id: cycleId } });
    return { success: true };
  }

  async addMilestone(
    clubId: string,
    cycleId: string,
    userId: string,
    data: {
      title: string;
      description?: string;
      targetPart?: string;
      expectedDate?: string;
    },
  ) {
    await this.ensureModerator(clubId, userId);

    if (!data.title?.trim()) {
      throw new BadRequestException('Título é obrigatório');
    }

    const count = await this.prisma.clubCycleMilestone.count({
      where: { cycleId },
    });

    return this.prisma.clubCycleMilestone.create({
      data: {
        cycleId,
        title: data.title.trim(),
        description: data.description?.trim() || null,
        targetPart: data.targetPart?.trim() || null,
        expectedDate: data.expectedDate ? new Date(data.expectedDate) : null,
        order: count,
      },
    });
  }

  async updateMilestone(
    clubId: string,
    cycleId: string,
    milestoneId: string,
    userId: string,
    data: {
      title?: string;
      description?: string;
      targetPart?: string;
      expectedDate?: string | null;
    },
  ) {
    await this.ensureModerator(clubId, userId);

    return this.prisma.clubCycleMilestone.update({
      where: { id: milestoneId },
      data: {
        ...(data.title !== undefined && { title: data.title.trim() }),
        ...(data.description !== undefined && {
          description: data.description?.trim() || null,
        }),
        ...(data.targetPart !== undefined && {
          targetPart: data.targetPart?.trim() || null,
        }),
        ...(data.expectedDate !== undefined && {
          expectedDate: data.expectedDate ? new Date(data.expectedDate) : null,
        }),
      },
    });
  }

  async deleteMilestone(
    clubId: string,
    _cycleId: string,
    milestoneId: string,
    userId: string,
  ) {
    await this.ensureModerator(clubId, userId);
    await this.prisma.clubCycleMilestone.delete({
      where: { id: milestoneId },
    });
    return { success: true };
  }

  async updateMemberProgress(
    clubId: string,
    cycleId: string,
    userId: string,
    status: MediaUserStatus,
  ) {
    await this.ensureMember(clubId, userId);

    const cycle = await this.prisma.clubCycle.findFirst({
      where: { id: cycleId, clubId },
      include: { club: true },
    });

    if (!cycle) {
      throw new NotFoundException('Ciclo não encontrado');
    }

    const allowed: MediaUserStatus[] =
      cycle.club.type === 'BOOK'
        ? ['WANT_TO_READ', 'READING', 'READ']
        : ['WATCHLIST', 'WATCHED'];

    if (!allowed.includes(status)) {
      throw new BadRequestException('Status inválido para este clube');
    }

    await this.prisma.mediaUser.deleteMany({
      where: {
        userId,
        mediaId: cycle.mediaId,
        status: { in: allowed },
      },
    });

    return this.prisma.mediaUser.create({
      data: {
        userId,
        mediaId: cycle.mediaId,
        status,
      },
    });
  }

  async closeCycle(clubId: string, cycleId: string, userId: string) {
    const club = await this.ensureModerator(clubId, userId);

    const cycle = await this.prisma.clubCycle.findFirst({
      where: { id: cycleId, clubId },
    });
    if (!cycle) {
      throw new NotFoundException('Ciclo não encontrado');
    }

    if (new Date(cycle.startDate) > new Date()) {
      throw new BadRequestException(
        'Não é possível encerrar um ciclo antes da data de início',
      );
    }

    const updated = await this.prisma.clubCycle.update({
      where: { id: cycleId },
      data: {
        status: 'CLOSED',
        actualEndDate: cycle.actualEndDate || new Date(),
      },
    });

    const members = await this.prisma.clubMember.findMany({
      where: { clubId },
      select: { userId: true },
    });

    const targetStatus: MediaUserStatus =
      club.type === 'BOOK' ? 'READ' : 'WATCHED';
    const exclusiveGroup: MediaUserStatus[] =
      club.type === 'BOOK'
        ? ['READ', 'READING', 'WANT_TO_READ']
        : ['WATCHED', 'WATCHLIST'];

    for (const m of members) {
      const alreadyDone = await this.prisma.mediaUser.findUnique({
        where: {
          userId_mediaId_status: {
            userId: m.userId,
            mediaId: cycle.mediaId,
            status: targetStatus,
          },
        },
      });

      if (!alreadyDone) {
        await this.prisma.mediaUser.deleteMany({
          where: {
            userId: m.userId,
            mediaId: cycle.mediaId,
            status: { in: exclusiveGroup },
          },
        });
        await this.prisma.mediaUser.create({
          data: {
            userId: m.userId,
            mediaId: cycle.mediaId,
            status: targetStatus,
          },
        });
      }
    }

    return updated;
  }

  async submitEvaluation(
    clubId: string,
    cycleId: string,
    userId: string,
    data: {
      overallRating: number;
      categoryScores?: Record<string, number>;
      reviewContent?: string;
    },
  ) {
    await this.ensureMember(clubId, userId);

    const cycle = await this.prisma.clubCycle.findFirst({
      where: { id: cycleId, clubId },
    });
    if (!cycle) {
      throw new NotFoundException('Ciclo não encontrado');
    }
    if (cycle.status !== 'CLOSED') {
      throw new BadRequestException(
        'As avaliações só são liberadas após o encerramento do ciclo',
      );
    }

    const mode = cycle.evaluationMode || 'OVERALL';

    const cleanCategoryScores: Record<string, number> = {};
    if (mode === 'CATEGORIES') {
      if (data.categoryScores) {
        for (const [cat, val] of Object.entries(data.categoryScores)) {
          if (val !== undefined && val !== null) {
            cleanCategoryScores[cat] = this.validateQuarterRating(val, cat);
          }
        }
      }
    }

    let overallRating: number;
    if (mode === 'CATEGORIES') {
      const vals = Object.values(cleanCategoryScores);
      if (vals.length === 0) {
        throw new BadRequestException('Avalie as categorias do ciclo');
      }
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      overallRating = Number((Math.round(avg * 4) / 4).toFixed(2));
    } else {
      overallRating = this.validateQuarterRating(
        data.overallRating,
        'Nota geral',
      );
    }

    const evaluation = await this.prisma.clubCycleEvaluation.upsert({
      where: {
        cycleId_userId: { cycleId, userId },
      },
      create: {
        cycleId,
        userId,
        overallRating,
        categoryScores: cleanCategoryScores,
        reviewContent: data.reviewContent?.trim() || null,
      },
      update: {
        overallRating,
        categoryScores: cleanCategoryScores,
        reviewContent: data.reviewContent?.trim() || null,
      },
    });

    const existingReview = await this.prisma.review.findUnique({
      where: {
        userId_mediaId: { userId, mediaId: cycle.mediaId },
      },
    });

    if (existingReview) {
      await this.prisma.review.update({
        where: { id: existingReview.id },
        data: {
          rating: overallRating,
          ...(data.reviewContent?.trim()
            ? { content: data.reviewContent.trim() }
            : {}),
        },
      });
    } else {
      await this.prisma.review.create({
        data: {
          userId,
          mediaId: cycle.mediaId,
          rating: overallRating,
          content: data.reviewContent?.trim() || '',
        },
      });
    }

    return evaluation;
  }
}

