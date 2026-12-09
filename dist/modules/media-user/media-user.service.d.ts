import { MediaType, MediaUserStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export declare class MediaUserService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private validateStatusByMediaType;
    addMediaUserStatus({ userId, mediaId, status, }: {
        userId: string;
        mediaId: string;
        status: MediaUserStatus;
    }): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        mediaId: string;
        status: import(".prisma/client").$Enums.MediaUserStatus;
    }>;
    removeMediaUserStatus({ userId, mediaId, status, }: {
        userId: string;
        mediaId: string;
        status: MediaUserStatus;
    }): Promise<{
        message: string;
    }>;
    getMyMediaStatuses({ userId, status, type, }: {
        userId: string;
        status?: MediaUserStatus;
        type?: MediaType;
    }): Promise<({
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
    })[]>;
}
