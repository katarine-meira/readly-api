import { MediaType, MediaUserStatus } from '@prisma/client';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { MediaUserService } from './media-user.service';
export declare class MediaUserController {
    private readonly mediaUserService;
    constructor(mediaUserService: MediaUserService);
    addMediaUserStatus(user: AuthUser, body: {
        mediaId: string;
        status: MediaUserStatus;
    }): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        mediaId: string;
        status: import(".prisma/client").$Enums.MediaUserStatus;
    }>;
    getMyMediaStatuses(user: AuthUser, status?: MediaUserStatus, type?: MediaType): Promise<({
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
    removeMediaUserStatus(user: AuthUser, mediaId: string, status: MediaUserStatus): Promise<{
        message: string;
    }>;
}
