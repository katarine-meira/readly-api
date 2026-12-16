import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private async generateUniqueUsername(name: string): Promise<string> {
    const base =
      name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'usuario';

    let candidate = base;
    let suffix = 1;

    while (
      await this.prisma.user.findUnique({ where: { username: candidate } })
    ) {
      candidate = `${base}${suffix}`;
      suffix += 1;
    }

    return candidate;
  }

  async register(name: string, email: string, password: string) {
    const userExists = await this.prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      throw new BadRequestException('Email já está em uso');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const username = await this.generateUniqueUsername(name);

    const user = await this.prisma.user.create({
      data: {
        name,
        email,
        username,
        password: hashedPassword,
      },
    });

    const token = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
    });

    return { user, token };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('Usuário não encontrado');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new BadRequestException('Senha inválida');
    }

    const token = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
    });

    return { user, token };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        bio: true,
        avatar: true,
        createdAt: true,
        reviews: {
          include: {
            media: {
              include: {
                movieDetails: true,
                bookDetails: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        mediaRelations: {
          include: {
            media: {
              include: {
                movieDetails: true,
                bookDetails: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        lists: {
          include: {
            items: {
              include: {
                media: {
                  include: {
                    movieDetails: true,
                    bookDetails: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('Usuário não encontrado');
    }

    return user;
  }

  async getMyStats(userId: string) {
    const [
      followers,
      following,
      readBooks,
      bookReviews,
      watchedMovies,
      movieReviews,
    ] = await Promise.all([
      this.prisma.follows.count({ where: { followingId: userId } }),
      this.prisma.follows.count({ where: { followerId: userId } }),
      this.prisma.mediaUser.findMany({
        where: {
          userId,
          status: 'READ',
          media: { type: 'BOOK' },
        },
        select: {
          media: {
            select: {
              bookDetails: {
                select: { pageCount: true },
              },
            },
          },
        },
      }),
      this.prisma.review.count({
        where: { userId, media: { type: 'BOOK' } },
      }),
      this.prisma.mediaUser.findMany({
        where: {
          userId,
          status: 'WATCHED',
          media: { type: 'MOVIE' },
        },
        select: {
          media: {
            select: {
              movieDetails: {
                select: { id: true, tmdbId: true, runtime: true },
              },
            },
          },
        },
      }),
      this.prisma.review.count({
        where: { userId, media: { type: 'MOVIE' } },
      }),
    ]);

    const pagesRead = readBooks.reduce(
      (sum, item) => sum + (item.media?.bookDetails?.pageCount || 0),
      0,
    );

    let totalMinutes = 0;
    const tmdbKey = process.env.TMDB_API_KEY;

    for (const item of watchedMovies) {
      const details = item.media?.movieDetails;
      if (!details) continue;

      let runtime = details.runtime;
      if (runtime == null && tmdbKey) {
        try {
          const res = await axios.get(
            `https://api.themoviedb.org/3/movie/${details.tmdbId}`,
            { params: { api_key: tmdbKey, language: 'pt-BR' } },
          );
          runtime = res.data?.runtime || 0;
          if (runtime > 0) {
            await this.prisma.movieDetails.update({
              where: { id: details.id },
              data: { runtime },
            });
          }
        } catch {
          runtime = 0;
        }
      }

      totalMinutes += runtime || 0;
    }

    const movieHours = Math.round((totalMinutes / 60) * 10) / 10;

    return {
      followers,
      following,
      booksRead: readBooks.length,
      pagesRead,
      bookReviews,
      moviesWatched: watchedMovies.length,
      movieHours,
      movieReviews,
    };
  }

  async getMyReadingGoal(userId: string) {
    const goal = await this.prisma.readingGoal.findUnique({
      where: { userId },
    });

    if (!goal) {
      return { goal: null };
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    const isExpired =
      goal.month !== null
        ? currentYear > goal.year ||
          (currentYear === goal.year && currentMonth > goal.month)
        : currentYear > goal.year;

    if (isExpired) {
      await this.prisma.readingGoal.delete({ where: { id: goal.id } });
      return { goal: null };
    }

    const startDate =
      goal.month !== null
        ? new Date(goal.year, goal.month - 1, 1)
        : new Date(goal.year, 0, 1);

    const endDate =
      goal.month !== null
        ? new Date(goal.year, goal.month, 1)
        : new Date(goal.year + 1, 0, 1);

    const completed = await this.prisma.mediaUser.count({
      where: {
        userId,
        status: 'READ',
        media: { type: 'BOOK' },
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });

    const percentage = Math.min(
      100,
      Math.round((completed / goal.target) * 100),
    );

    return {
      goal: {
        id: goal.id,
        year: goal.year,
        month: goal.month,
        target: goal.target,
        completed,
        percentage,
      },
    };
  }

  async upsertMyReadingGoal(
    userId: string,
    data: { year: number; month?: number | null; target: number },
  ) {
    const year = Number(data.year);
    const month =
      data.month !== undefined && data.month !== null && data.month !== ('' as any)
        ? Number(data.month)
        : null;
    const target = Number(data.target);

    if (!year || Number.isNaN(year) || year < 2000) {
      throw new BadRequestException('Ano inválido');
    }

    if (month !== null && (Number.isNaN(month) || month < 1 || month > 12)) {
      throw new BadRequestException('Mês inválido');
    }

    if (!target || Number.isNaN(target) || target < 1) {
      throw new BadRequestException('A meta deve ser de pelo menos 1 livro');
    }

    await this.prisma.readingGoal.upsert({
      where: { userId },
      create: { userId, year, month, target },
      update: { year, month, target },
    });

    return this.getMyReadingGoal(userId);
  }

  async getPublicUserProfile(userId: string) {
    const [user, followersCount, followingCount] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          username: true,
          bio: true,
          avatar: true,
          createdAt: true,
          _count: {
            select: {
              reviews: true,
              lists: true,
            },
          },
          reviews: {
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
              media: {
                include: {
                  movieDetails: true,
                  bookDetails: true,
                },
              },
            },
          },
          mediaRelations: {
            take: 20,
            orderBy: { createdAt: 'desc' },
            include: {
              media: {
                include: {
                  movieDetails: true,
                  bookDetails: true,
                },
              },
            },
          },
          lists: {
            where: { visibility: 'PUBLIC' },
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
              items: {
                include: {
                  media: {
                    include: {
                      movieDetails: true,
                      bookDetails: true,
                    },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.follows.count({ where: { followingId: userId } }),
      this.prisma.follows.count({ where: { followerId: userId } }),
    ]);

    if (!user) {
      throw new BadRequestException('Usuário não encontrado');
    }

    const { _count, ...userData } = user;

    return {
      ...userData,
      stats: {
        followers: followersCount,
        following: followingCount,
        reviews: _count.reviews,
        lists: _count.lists,
      },
    };
  }

  async updateMyProfile(
    userId: string,
    data: { name: string; username?: string; bio?: string; avatar?: string },
  ) {
    const { name, username, bio, avatar } = data;

    if (!name || !name.trim()) {
      throw new BadRequestException('Nome é obrigatório');
    }

    const normalizedUsername = username
      ? username.trim().replace(/^@+/, '').toLowerCase()
      : null;

    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data: {
          name: name.trim(),
          username: normalizedUsername || null,
          bio: bio?.trim() || null,
          avatar: avatar || null,
        },
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          bio: true,
          avatar: true,
          createdAt: true,
        },
      });
    } catch (error: any) {
      if (error?.code === 'P2002') {
        throw new BadRequestException('Este nome de usuário já está em uso');
      }
      throw error;
    }
  }

  async searchUsers({
    search,
    currentUserId,
  }: {
    search: string;
    currentUserId: string;
  }) {
    if (!search || search.trim().length < 2) {
      throw new BadRequestException(
        'Informe pelo menos 2 caracteres para buscar usuários',
      );
    }

    const term = search.trim().replace(/^@+/, '');

    const users = await this.prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        OR: [
          {
            name: {
              contains: term,
              mode: 'insensitive',
            },
          },
          {
            username: {
              contains: term,
              mode: 'insensitive',
            },
          },
        ],
      },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        createdAt: true,
      },
      take: 20,
      orderBy: { name: 'asc' },
    });

    const following = await this.prisma.follows.findMany({
      where: { followerId: currentUserId },
      select: { followingId: true },
    });

    const followingIds = following.map((item) => item.followingId);

    return users.map((user) => ({
      ...user,
      isFollowing: followingIds.includes(user.id),
    }));
  }
}

