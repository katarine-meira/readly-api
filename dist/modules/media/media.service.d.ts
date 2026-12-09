import { MediaType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export declare class MediaService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getMediaById(id: string): Promise<{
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
    }>;
    getAllMedias({ type }: {
        type?: MediaType;
    }): Promise<({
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
    })[]>;
}
