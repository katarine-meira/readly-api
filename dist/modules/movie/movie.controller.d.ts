import { MovieService } from './movie.service';
export declare class MovieController {
    private readonly movieService;
    constructor(movieService: MovieService);
    getMovies(search?: string, page?: string, genre?: string, sort?: string): Promise<any>;
    getMovieDetails(tmdbId: string): Promise<{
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
}
