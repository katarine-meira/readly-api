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
exports.ReviewService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const movie_service_1 = require("../movie/movie.service");
let ReviewService = class ReviewService {
    constructor(prisma, movieService) {
        this.prisma = prisma;
        this.movieService = movieService;
    }
    validateRating(rating) {
        const numericRating = Number(rating);
        if (Number.isNaN(numericRating)) {
            throw new common_1.BadRequestException('Nota inválida');
        }
        if (numericRating < 0 || numericRating > 5) {
            throw new common_1.BadRequestException('Nota deve ser entre 0 e 5');
        }
        return numericRating;
    }
    async createReview({ userId, tmdbId, mediaId, rating, content, }) {
        const numericRating = this.validateRating(rating);
        if (!content || content.trim() === '') {
            throw new common_1.BadRequestException('Conteúdo da review é obrigatório');
        }
        let finalMediaId = mediaId;
        if (!finalMediaId && tmdbId) {
            const movie = await this.movieService.ensureMovieExists(Number(tmdbId));
            finalMediaId = movie.id;
        }
        if (!finalMediaId) {
            throw new common_1.BadRequestException('Informe o mediaId ou tmdbId');
        }
        const alreadyReviewed = await this.prisma.review.findFirst({
            where: {
                userId,
                mediaId: finalMediaId,
            },
        });
        if (alreadyReviewed) {
            throw new common_1.BadRequestException('Você já avaliou essa mídia');
        }
        return this.prisma.review.create({
            data: {
                userId,
                mediaId: finalMediaId,
                rating: numericRating,
                content: content.trim(),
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
    async getMyReviews(userId) {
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
    async getUserReviews(userId) {
        return this.getMyReviews(userId);
    }
    async updateReview({ reviewId, userId, rating, content, }) {
        const review = await this.prisma.review.findUnique({
            where: { id: reviewId },
        });
        if (!review) {
            throw new common_1.BadRequestException('Review não encontrada');
        }
        if (review.userId !== userId) {
            throw new common_1.BadRequestException('Você não pode editar essa review');
        }
        const data = {};
        if (rating !== undefined) {
            data.rating = this.validateRating(rating);
        }
        if (content !== undefined) {
            if (!content || content.trim() === '') {
                throw new common_1.BadRequestException('Conteúdo da review não pode ser vazio');
            }
            data.content = content.trim();
        }
        if (Object.keys(data).length === 0) {
            throw new common_1.BadRequestException('Informe ao menos um campo para atualizar');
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
    async deleteReview({ reviewId, userId, }) {
        const review = await this.prisma.review.findUnique({
            where: { id: reviewId },
        });
        if (!review) {
            throw new common_1.BadRequestException('Review não encontrada');
        }
        if (review.userId !== userId) {
            throw new common_1.BadRequestException('Você não pode deletar essa review');
        }
        await this.prisma.review.delete({
            where: { id: reviewId },
        });
        return {
            message: 'Review deletada com sucesso',
        };
    }
};
exports.ReviewService = ReviewService;
exports.ReviewService = ReviewService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        movie_service_1.MovieService])
], ReviewService);
//# sourceMappingURL=review.service.js.map