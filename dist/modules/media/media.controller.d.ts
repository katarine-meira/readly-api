import { MediaType } from '@prisma/client';
import { MediaService } from './media.service';
export declare class MediaController {
    private readonly mediaService;
    constructor(mediaService: MediaService);
    getAllMedias(type?: MediaType): Promise<({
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
}
