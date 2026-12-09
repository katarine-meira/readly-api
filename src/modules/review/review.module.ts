import { Module } from '@nestjs/common';
import { MovieModule } from '../movie/movie.module';
import { ReviewController } from './review.controller';
import { ReviewService } from './review.service';

@Module({
  imports: [MovieModule],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule {}

