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
exports.FeedService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let FeedService = class FeedService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getFeed(userId) {
        const following = await this.prisma.follows.findMany({
            where: { followerId: userId },
            select: { followingId: true },
        });
        const followingIds = following.map((item) => item.followingId);
        if (followingIds.length === 0) {
            return [];
        }
        const [reviews, mediaStatuses] = await Promise.all([
            this.prisma.review.findMany({
                where: { userId: { in: followingIds } },
                include: {
                    user: { select: { id: true, name: true } },
                    media: { include: { movieDetails: true, bookDetails: true } },
                },
                orderBy: { createdAt: 'desc' },
                take: 30,
            }),
            this.prisma.mediaUser.findMany({
                where: { userId: { in: followingIds } },
                include: {
                    user: { select: { id: true, name: true } },
                    media: { include: { movieDetails: true, bookDetails: true } },
                },
                orderBy: { createdAt: 'desc' },
                take: 30,
            }),
        ]);
        const reviewActivities = reviews.map((review) => ({
            id: `review-${review.id}`,
            type: 'REVIEW',
            createdAt: review.createdAt,
            user: review.user,
            media: review.media,
            review: {
                id: review.id,
                rating: review.rating,
                content: review.content,
            },
        }));
        const statusActivities = mediaStatuses.map((mediaStatus) => ({
            id: `status-${mediaStatus.id}`,
            type: 'MEDIA_STATUS',
            createdAt: mediaStatus.createdAt,
            user: mediaStatus.user,
            media: mediaStatus.media,
            status: mediaStatus.status,
        }));
        return [...reviewActivities, ...statusActivities]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 40);
    }
};
exports.FeedService = FeedService;
exports.FeedService = FeedService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FeedService);
//# sourceMappingURL=feed.service.js.map