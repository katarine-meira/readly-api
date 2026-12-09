import { Controller, Get, Param, Query } from '@nestjs/common';
import { MovieService } from './movie.service';

@Controller('movies')
export class MovieController {
  constructor(private readonly movieService: MovieService) {}

  @Get()
  async getMovies(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('genre') genre?: string,
    @Query('sort') sort?: string,
  ) {
    return this.movieService.searchMovies({
      search,
      page: page ? Number(page) : 1,
      genre,
      sort,
    });
  }

  @Get(':tmdbId')
  async getMovieDetails(@Param('tmdbId') tmdbId: string) {
    return this.movieService.getMovieDetails(Number(tmdbId));
  }
}

