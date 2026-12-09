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
exports.MediaUserService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const MOVIE_STATUSES = ['WATCHED', 'WATCHLIST', 'FAVORITE'];
const BOOK_STATUSES = [
    'READ',
    'READING',
    'WANT_TO_READ',
    'FAVORITE',
];
const MOVIE_EXCLUSIVE_STATUSES = ['WATCHED', 'WATCHLIST'];
const BOOK_EXCLUSIVE_STATUSES = [
    'READ',
    'READING',
    'WANT_TO_READ',
];
let MediaUserService = class MediaUserService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    validateStatusByMediaType(mediaType, status) {
        if (mediaType === 'MOVIE' && !MOVIE_STATUSES.includes(status)) {
            throw new common_1.BadRequestException('Status inválido para filme');
        }
        if (mediaType === 'BOOK' && !BOOK_STATUSES.includes(status)) {
            throw new common_1.BadRequestException('Status inválido para livro');
        }
    }
    async addMediaUserStatus({ userId, mediaId, status, }) {
        if (!mediaId || !status) {
            throw new common_1.BadRequestException('mediaId e status são obrigatórios');
        }
        const media = await this.prisma.media.findUnique({
            where: { id: mediaId },
            include: { movieDetails: true, bookDetails: true },
        });
        if (!media) {
            throw new common_1.BadRequestException('Mídia não encontrada');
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
                    },
                },
            },
        });
    }
    async removeMediaUserStatus({ userId, mediaId, status, }) {
        const relation = await this.prisma.mediaUser.findUnique({
            where: {
                userId_mediaId_status: { userId, mediaId, status },
            },
        });
        if (!relation) {
            throw new common_1.BadRequestException('Esse status não existe para essa mídia');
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
    async getMyMediaStatuses({ userId, status, type, }) {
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
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.MediaUserService = MediaUserService;
exports.MediaUserService = MediaUserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MediaUserService);
//# sourceMappingURL=media-user.service.js.map