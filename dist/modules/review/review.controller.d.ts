import { AuthUser } from '../../common/decorators/current-user.decorator';
import { ReviewService } from './review.service';
export declare class ReviewController {
    private readonly reviewService;
    constructor(reviewService: ReviewService);
    createReview(user: AuthUser, body: {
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
    getMyReviews(user: AuthUser): Promise<({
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
    updateReview(id: string, user: AuthUser, body: {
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
    deleteReview(id: string, user: AuthUser): Promise<{
        message: string;
    }>;
}
