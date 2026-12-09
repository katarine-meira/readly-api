import { PrismaService } from '../../prisma/prisma.service';
export declare class FeedService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getFeed(userId: string): Promise<({
        id: string;
        type: string;
        createdAt: Date;
        user: {
            id: string;
            name: string;
        };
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
        review: {
            id: string;
            rating: number;
            content: string;
        };
    } | {
        id: string;
        type: string;
        createdAt: Date;
        user: {
            id: string;
            name: string;
        };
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
        status: import(".prisma/client").$Enums.MediaUserStatus;
    })[]>;
}
