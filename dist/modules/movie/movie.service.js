"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MovieService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const prisma_service_1 = require("../../prisma/prisma.service");
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
let MovieService = class MovieService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    getApiKey() {
        return process.env.TMDB_API_KEY || '';
    }
    async fetchMovieFromTmdb(tmdbId) {
        try {
            const response = await axios_1.default.get(`${TMDB_BASE_URL}/movie/${tmdbId}`, {
                params: {
                    api_key: this.getApiKey(),
                    language: 'pt-BR',
                },
            });
            return response.data;
        }
        catch {
            throw new common_1.BadRequestException('Erro ao buscar detalhes do filme na TMDB API');
        }
    }
    async ensureMovieExists(tmdbId) {
        let movie = await this.prisma.media.findFirst({
            where: {
                type: 'MOVIE',
                movieDetails: { tmdbId },
            },
            include: { movieDetails: true },
        });
        if (movie)
            return movie;
        const tmdbMovie = await this.fetchMovieFromTmdb(tmdbId);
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
                    },
                },
            },
            include: { movieDetails: true },
        });
        return movie;
    }
    async getMovieDetails(tmdbId) {
        const movie = await this.ensureMovieExists(tmdbId);
        const [reviews, aggregation, tmdbMovie] = await Promise.all([
            this.prisma.review.findMany({
                where: { mediaId: movie.id },
                include: {
                    user: {
                        select: { id: true, name: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.review.aggregate({
                where: { mediaId: movie.id },
                _avg: { rating: true },
                _count: true,
            }),
            this.fetchMovieFromTmdb(tmdbId),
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
    async searchMovies({ search, page = 1, genre, sort, }) {
        const url = search
            ? `${TMDB_BASE_URL}/search/movie`
            : `${TMDB_BASE_URL}/discover/movie`;
        try {
            const response = await axios_1.default.get(url, {
                params: {
                    api_key: this.getApiKey(),
                    query: search,
                    page,
                    with_genres: genre,
                    sort_by: sort === 'popular' ? 'popularity.desc' : 'vote_average.desc',
                    language: 'pt-BR',
                },
            });
            return response.data;
        }
        catch {
            throw new common_1.BadRequestException('Erro ao buscar filmes na TMDB API');
        }
    }
};
exports.MovieService = MovieService;
exports.MovieService = MovieService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MovieService);
//# sourceMappingURL=movie.service.js.map