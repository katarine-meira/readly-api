import { PrismaService } from '../../prisma/prisma.service';
import { MovieService } from '../movie/movie.service';
export declare class ReviewService {
    private readonly prisma;
    private readonly movieService;
    constructor(prisma: PrismaService, movieService: MovieService);
    private validateRating;
    createReview({ userId, tmdbId, mediaId, rating, content, }: {
        userId: string;
        tmdbId?: number;
        mediaId?: string;
        rating: number;
        content: string;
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
        createdAt: Date;
        content: string;
        rating: number;
        userId: string;
        mediaId: string;
    }>;
    getMyReviews(userId: string): Promise<({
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
    })[]>;
    getUserReviews(userId: string): Promise<({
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
    })[]>;
    updateReview({ reviewId, userId, rating, content, }: {
        reviewId: string;
        userId: string;
        rating?: number;
        content?: string;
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
        createdAt: Date;
        content: string;
        rating: number;
        userId: string;
        mediaId: string;
    }>;
    deleteReview({ reviewId, userId, }: {
        reviewId: string;
        userId: string;
    }): Promise<{
        message: string;
    }>;
}
