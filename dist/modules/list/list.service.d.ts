import { ListVisibility } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export declare class ListService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createList(userId: string, data: {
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
    getMyLists(userId: string): Promise<({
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
    updateList({ userId, listId, name, description, visibility, }: {
        userId: string;
        listId: string;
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
    deleteList({ userId, listId }: {
        userId: string;
        listId: string;
    }): Promise<{
        message: string;
    }>;
    addMediaToList(userId: string, listId: string, mediaId: string): Promise<{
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
    removeMediaFromList(userId: string, listId: string, mediaId: string): Promise<{
        id: string;
        mediaId: string;
        listId: string;
    }>;
}
