import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
export declare class UserService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(name: string, email: string, password: string): Promise<{
        id: string;
        email: string;
        username: string | null;
        name: string;
        password: string;
        bio: string | null;
        avatar: string | null;
        createdAt: Date;
    }>;
    login(email: string, password: string): Promise<{
        user: {
            id: string;
            email: string;
            username: string | null;
            name: string;
            password: string;
            bio: string | null;
            avatar: string | null;
            createdAt: Date;
        };
        token: string;
    }>;
    getMe(userId: string): Promise<{
        id: string;
        email: string;
        username: string;
        name: string;
        bio: string;
        avatar: string;
        createdAt: Date;
        reviews: ({
            media: {
                movieDetails: {
                    id: string;
                    mediaId: string;
                    tmdbId: number;
                };
                bookDetails: {
                    id: string;
                    mediaId: string;
                    googleBooksId: string;
                    authors: string[];
                    publisher: string | null;
                    pageCount: number | null;
                    isbn: string | null;
                };
            } & {
                id: string;
                createdAt: Date;
                description: string | null;
                type: import(".prisma/client").$Enums.MediaType;
                title: string;
                posterPath: string | null;
                releaseDate: Date | null;
            };
        } & {
            id: string;
            createdAt: Date;
            content: string;
            rating: number;
            userId: string;
            mediaId: string;
        })[];
        lists: ({
            items: ({
                media: {
                    movieDetails: {
                        id: string;
                        mediaId: string;
                        tmdbId: number;
                    };
                    bookDetails: {
                        id: string;
                        mediaId: string;
                        googleBooksId: string;
                        authors: string[];
                        publisher: string | null;
                        pageCount: number | null;
                        isbn: string | null;
                    };
                } & {
                    id: string;
                    createdAt: Date;
                    description: string | null;
                    type: import(".prisma/client").$Enums.MediaType;
                    title: string;
                    posterPath: string | null;
                    releaseDate: Date | null;
                };
            } & {
                id: string;
                mediaId: string;
                listId: string;
            })[];
        } & {
            id: string;
            name: string;
            createdAt: Date;
            userId: string;
            description: string | null;
            visibility: import(".prisma/client").$Enums.ListVisibility;
        })[];
        mediaRelations: ({
            media: {
                movieDetails: {
                    id: string;
                    mediaId: string;
                    tmdbId: number;
                };
                bookDetails: {
                    id: string;
                    mediaId: string;
                    googleBooksId: string;
                    authors: string[];
                    publisher: string | null;
                    pageCount: number | null;
                    isbn: string | null;
                };
            } & {
                id: string;
                createdAt: Date;
                description: string | null;
                type: import(".prisma/client").$Enums.MediaType;
                title: string;
                posterPath: string | null;
                releaseDate: Date | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            mediaId: string;
            status: import(".prisma/client").$Enums.MediaUserStatus;
        })[];
    }>;
    getPublicUserProfile(userId: string): Promise<{
        stats: {
            followers: number;
            following: number;
            reviews: number;
            lists: number;
        };
        id: string;
        username: string;
        name: string;
        bio: string;
        avatar: string;
        createdAt: Date;
        reviews: ({
            media: {
                movieDetails: {
                    id: string;
                    mediaId: string;
                    tmdbId: number;
                };
                bookDetails: {
                    id: string;
                    mediaId: string;
                    googleBooksId: string;
                    authors: string[];
                    publisher: string | null;
                    pageCount: number | null;
                    isbn: string | null;
                };
            } & {
                id: string;
                createdAt: Date;
                description: string | null;
                type: import(".prisma/client").$Enums.MediaType;
                title: string;
                posterPath: string | null;
                releaseDate: Date | null;
            };
        } & {
            id: string;
            createdAt: Date;
            content: string;
            rating: number;
            userId: string;
            mediaId: string;
        })[];
        lists: ({
            items: ({
                media: {
                    movieDetails: {
                        id: string;
                        mediaId: string;
                        tmdbId: number;
                    };
                    bookDetails: {
                        id: string;
                        mediaId: string;
                        googleBooksId: string;
                        authors: string[];
                        publisher: string | null;
                        pageCount: number | null;
                        isbn: string | null;
                    };
                } & {
                    id: string;
                    createdAt: Date;
                    description: string | null;
                    type: import(".prisma/client").$Enums.MediaType;
                    title: string;
                    posterPath: string | null;
                    releaseDate: Date | null;
                };
            } & {
                id: string;
                mediaId: string;
                listId: string;
            })[];
        } & {
            id: string;
            name: string;
            createdAt: Date;
            userId: string;
            description: string | null;
            visibility: import(".prisma/client").$Enums.ListVisibility;
        })[];
        mediaRelations: ({
            media: {
                movieDetails: {
                    id: string;
                    mediaId: string;
                    tmdbId: number;
                };
                bookDetails: {
                    id: string;
                    mediaId: string;
                    googleBooksId: string;
                    authors: string[];
                    publisher: string | null;
                    pageCount: number | null;
                    isbn: string | null;
                };
            } & {
                id: string;
                createdAt: Date;
                description: string | null;
                type: import(".prisma/client").$Enums.MediaType;
                title: string;
                posterPath: string | null;
                releaseDate: Date | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            mediaId: string;
            status: import(".prisma/client").$Enums.MediaUserStatus;
        })[];
    }>;
    updateMyProfile(userId: string, data: {
        name: string;
        username?: string;
        bio?: string;
        avatar?: string;
    }): Promise<{
        id: string;
        email: string;
        username: string;
        name: string;
        bio: string;
        avatar: string;
        createdAt: Date;
    }>;
    searchUsers({ search, currentUserId, }: {
        search: string;
        currentUserId: string;
    }): Promise<{
        isFollowing: boolean;
        id: string;
        name: string;
        createdAt: Date;
    }[]>;
}
