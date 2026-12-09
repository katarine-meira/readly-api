import { PrismaService } from '../../prisma/prisma.service';
export declare class MovieService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getApiKey;
    private fetchMovieFromTmdb;
    ensureMovieExists(tmdbId: number): Promise<{
        movieDetails: {
            id: string;
            mediaId: string;
            tmdbId: number;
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
    getMovieDetails(tmdbId: number): Promise<{
        movie: {
            id: string;
            tmdbId: any;
            type: import(".prisma/client").$Enums.MediaType;
            title: any;
            overview: any;
            poster_url: string;
            backdrop_url: string;
            release_date: any;
            runtime: any;
            genres: any;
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
    searchMovies({ search, page, genre, sort, }: {
        search?: string;
        page?: number;
        genre?: string;
        sort?: string;
    }): Promise<any>;
}
