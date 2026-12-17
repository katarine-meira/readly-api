import { Module } from '@nestjs/common';
import { BookModule } from '../book/book.module';
import { MovieModule } from '../movie/movie.module';
import { ClubController } from './club.controller';
import { ClubService } from './club.service';

@Module({
  imports: [BookModule, MovieModule],
  controllers: [ClubController],
  providers: [ClubService],
})
export class ClubModule {}

