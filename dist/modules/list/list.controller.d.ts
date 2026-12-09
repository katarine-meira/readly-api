import { ListVisibility } from '@prisma/client';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { ListService } from './list.service';
export declare class ListController {
    private readonly listService;
    constructor(listService: ListService);
    createList(user: AuthUser, body: {
        name: string;
        description?: string;
        visibility?: ListVisibility;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        visibility: import(".prisma/client").$Enums.ListVisibility;
    }>;
    getMyLists(user: AuthUser): Promise<({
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
    })[]>;
    getPublicUserLists(userId: string): Promise<({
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
    })[]>;
    updateList(listId: string, user: AuthUser, body: {
        name?: string;
        description?: string;
        visibility?: ListVisibility;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        visibility: import(".prisma/client").$Enums.ListVisibility;
    }>;
    deleteList(listId: string, user: AuthUser): Promise<{
        message: string;
    }>;
    addMediaToList(listId: string, user: AuthUser, body: {
        mediaId: string;
    }): Promise<{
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
    }>;
    removeMediaFromList(listId: string, mediaId: string, user: AuthUser): Promise<{
        id: string;
        mediaId: string;
        listId: string;
    }>;
}
