import { BadRequestException, Injectable } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../../prisma/prisma.service';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

@Injectable()
export class MovieService {
  constructor(private readonly prisma: PrismaService) {}

  private getApiKey(): string {
    return process.env.TMDB_API_KEY || '';
  }

  private async fetchMovieFromTmdb(tmdbId: number) {
    try {
      const response = await axios.get(`${TMDB_BASE_URL}/movie/${tmdbId}`, {
        params: {
          api_key: this.getApiKey(),
          language: 'pt-BR',
        },
      });
      return response.data;
    } catch {
      throw new BadRequestException(
        'Erro ao buscar detalhes do filme na TMDB API',
      );
    }
  }

  async ensureMovieExists(tmdbId: number, prefetchedTmdbMovie?: any) {
    let movie = await this.prisma.media.findFirst({
      where: {
        type: 'MOVIE',
        movieDetails: { tmdbId },
      },
      include: { movieDetails: true },
    });

    if (movie) {
      if (movie.movieDetails && movie.movieDetails.runtime == null && prefetchedTmdbMovie?.runtime) {
        await this.prisma.movieDetails.update({
          where: { id: movie.movieDetails.id },
          data: { runtime: prefetchedTmdbMovie.runtime },
        });
      }
      return movie;
    }

    const tmdbMovie =
      prefetchedTmdbMovie || (await this.fetchMovieFromTmdb(tmdbId));

    movie = await this.prisma.media.create({
      data: {
        type: 'MOVIE',
        title: tmdbMovie.title,
        description: tmdbMovie.overview,
        posterPath: tmdbMovie.poster_path,
        releaseDate: tmdbMovie.release_date
          ? new Date(tmdbMovie.release_date)
          : null,
        movieDetails: {
          create: {
            tmdbId: tmdbMovie.id,
            runtime: tmdbMovie.runtime || null,
          },
        },
      },
      include: { movieDetails: true },
    });

    return movie;
  }

  async getMovieDetails(tmdbId: number) {
    const tmdbMovie = await this.fetchMovieFromTmdb(tmdbId);
    const movie = await this.ensureMovieExists(tmdbId, tmdbMovie);

    const [reviews, aggregation] = await Promise.all([
      this.prisma.review.findMany({
        where: { mediaId: movie.id },
        include: {
          user: {
            select: { id: true, name: true, avatar: true },
          },
          likes: {
            select: { userId: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.aggregate({
        where: { mediaId: movie.id },
        _avg: { rating: true },
        _count: true,
      }),
    ]);

    return {
      movie: {
        id: movie.id,
        tmdbId: tmdbMovie.id,
        type: movie.type,
        title: tmdbMovie.title,
        overview: tmdbMovie.overview,
        poster_url: tmdbMovie.poster_path
          ? `${IMAGE_BASE_URL}${tmdbMovie.poster_path}`
          : null,
        backdrop_url: tmdbMovie.backdrop_path
          ? `${IMAGE_BASE_URL}${tmdbMovie.backdrop_path}`
          : null,
        release_date: tmdbMovie.release_date,
        runtime: tmdbMovie.runtime,
        genres: tmdbMovie.genres,
      },
      reviews,
      averageRating: aggregation._avg.rating || 0,
      totalReviews: aggregation._count,
    };
  }

  async searchMovies({
    search,
    page = 1,
    genre,
    sort,
  }: {
    search?: string;
    page?: number;
    genre?: string;
    sort?: string;
  }) {
    const url = search
      ? `${TMDB_BASE_URL}/search/movie`
      : `${TMDB_BASE_URL}/discover/movie`;

    try {
      const response = await axios.get(url, {
        params: {
          api_key: this.getApiKey(),
          query: search,
          page,
          with_genres: genre,
          sort_by:
            sort === 'popular' ? 'popularity.desc' : 'vote_average.desc',
          language: 'pt-BR',
        },
      });

      return response.data;
    } catch {
      throw new BadRequestException('Erro ao buscar filmes na TMDB API');
    }
  }
}

