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
exports.ListService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const MEDIA_INCLUDE = {
    movieDetails: true,
    bookDetails: true,
};
let ListService = class ListService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createList(userId, data) {
        const { name, description, visibility = 'PUBLIC' } = data;
        if (!name || name.trim() === '') {
            throw new common_1.BadRequestException('Nome da lista é obrigatório');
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
    async getMyLists(userId) {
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
    async getPublicUserLists(userId) {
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
    async updateList({ userId, listId, name, description, visibility, }) {
        const list = await this.prisma.list.findUnique({ where: { id: listId } });
        if (!list) {
            throw new common_1.BadRequestException('Lista não encontrada');
        }
        if (list.userId !== userId) {
            throw new common_1.BadRequestException('Você não pode editar essa lista');
        }
        const data = {};
        if (name !== undefined) {
            if (!name || name.trim() === '') {
                throw new common_1.BadRequestException('Nome da lista não pode ser vazio');
            }
            data.name = name.trim();
        }
        if (description !== undefined) {
            data.description = description?.trim() || null;
        }
        if (visibility !== undefined) {
            if (!['PUBLIC', 'PRIVATE'].includes(visibility)) {
                throw new common_1.BadRequestException('Visibilidade inválida');
            }
            data.visibility = visibility;
        }
        if (Object.keys(data).length === 0) {
            throw new common_1.BadRequestException('Informe algum campo para atualizar');
        }
        return this.prisma.list.update({
            where: { id: listId },
            data,
        });
    }
    async deleteList({ userId, listId }) {
        const list = await this.prisma.list.findUnique({ where: { id: listId } });
        if (!list) {
            throw new common_1.BadRequestException('Lista não encontrada');
        }
        if (list.userId !== userId) {
            throw new common_1.BadRequestException('Você não pode deletar essa lista');
        }
        await this.prisma.list.delete({ where: { id: listId } });
        return {
            message: 'Lista deletada com sucesso',
        };
    }
    async addMediaToList(userId, listId, mediaId) {
        const list = await this.prisma.list.findUnique({ where: { id: listId } });
        if (!list) {
            throw new common_1.BadRequestException('Lista não encontrada');
        }
        if (list.userId !== userId) {
            throw new common_1.BadRequestException('Você não pode alterar essa lista');
        }
        const media = await this.prisma.media.findUnique({ where: { id: mediaId } });
        if (!media) {
            throw new common_1.BadRequestException('Mídia não encontrada');
        }
        return this.prisma.listItem.create({
            data: { listId, mediaId },
            include: {
                media: { include: MEDIA_INCLUDE },
            },
        });
    }
    async removeMediaFromList(userId, listId, mediaId) {
        const list = await this.prisma.list.findUnique({ where: { id: listId } });
        if (!list) {
            throw new common_1.BadRequestException('Lista não encontrada');
        }
        if (list.userId !== userId) {
            throw new common_1.BadRequestException('Você não pode alterar essa lista');
        }
        return this.prisma.listItem.delete({
            where: {
                listId_mediaId: { listId, mediaId },
            },
        });
    }
};
exports.ListService = ListService;
exports.ListService = ListService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ListService);
//# sourceMappingURL=list.service.js.map