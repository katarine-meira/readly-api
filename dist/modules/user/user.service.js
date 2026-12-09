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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const prisma_service_1 = require("../../prisma/prisma.service");
let UserService = class UserService {
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(name, email, password) {
        const userExists = await this.prisma.user.findUnique({
            where: { email },
        });
        if (userExists) {
            throw new common_1.BadRequestException('Email já está em uso');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        return this.prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });
    }
    async login(email, password) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            throw new common_1.BadRequestException('Usuário não encontrado');
        }
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            throw new common_1.BadRequestException('Senha inválida');
        }
        const token = await this.jwtService.signAsync({
            id: user.id,
            email: user.email,
        });
        return { user, token };
    }
    async getMe(userId) {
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
            throw new common_1.BadRequestException('Usuário não encontrado');
        }
        return user;
    }
    async getPublicUserProfile(userId) {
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
            throw new common_1.BadRequestException('Usuário não encontrado');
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
    async updateMyProfile(userId, data) {
        const { name, username, bio, avatar } = data;
        if (!name || !name.trim()) {
            throw new common_1.BadRequestException('Nome é obrigatório');
        }
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                name: name.trim(),
                username: username?.trim() || null,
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
    }
    async searchUsers({ search, currentUserId, }) {
        if (!search || search.trim().length < 2) {
            throw new common_1.BadRequestException('Informe pelo menos 2 caracteres para buscar usuários');
        }
        const users = await this.prisma.user.findMany({
            where: {
                id: { not: currentUserId },
                name: {
                    contains: search.trim(),
                    mode: 'insensitive',
                },
            },
            select: {
                id: true,
                name: true,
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
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], UserService);
//# sourceMappingURL=user.service.js.map