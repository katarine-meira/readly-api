import { PrismaService } from '../../prisma/prisma.service';
export declare class BookService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getApiKey;
    ensureBookExists(googleBooksId: string): Promise<{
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
    getBookDetails(googleBooksId: string): Promise<{
        book: {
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
        reviews: ({
            user: {
                id: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            content: string;
            rating: number;
            userId: string;
            mediaId: string;
        })[];
        averageRating: number;
        totalReviews: number;
    }>;
    searchBooks({ search, page, }: {
        search?: string;
        page?: number;
    }): Promise<any>;
}
