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
exports.FollowService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let FollowService = class FollowService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async followUser(followerId, followingId) {
        if (followerId === followingId) {
            throw new common_1.BadRequestException('Você não pode seguir você mesmo');
        }
        const alreadyFollowing = await this.prisma.follows.findUnique({
            where: {
                followerId_followingId: { followerId, followingId },
            },
        });
        if (alreadyFollowing) {
            throw new common_1.BadRequestException('Você já segue esse usuário');
        }
        return this.prisma.follows.create({
            data: { followerId, followingId },
        });
    }
    async unfollowUser(followerId, followingId) {
        const follow = await this.prisma.follows.findUnique({
            where: {
                followerId_followingId: { followerId, followingId },
            },
        });
        if (!follow) {
            throw new common_1.BadRequestException('Você não segue esse usuário');
        }
        return this.prisma.follows.delete({
            where: {
                followerId_followingId: { followerId, followingId },
            },
        });
    }
    async getFollowers(userId) {
        return this.prisma.follows.findMany({
            where: { followingId: userId },
            include: {
                follower: {
                    select: { id: true, name: true, email: true },
                },
            },
        });
    }
    async getFollowing(userId) {
        return this.prisma.follows.findMany({
            where: { followerId: userId },
            include: {
                following: {
                    select: { id: true, name: true, email: true },
                },
            },
        });
    }
};
exports.FollowService = FollowService;
exports.FollowService = FollowService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FollowService);
//# sourceMappingURL=follow.service.js.map