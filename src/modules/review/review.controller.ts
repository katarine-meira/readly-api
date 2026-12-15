import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ReviewService } from './review.service';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createReview(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      tmdbId?: number;
      mediaId?: string;
      rating: number;
      content: string;
    },
  ) {
    return this.reviewService.createReview({
      userId: user.id,
      tmdbId: body.tmdbId,
      mediaId: body.mediaId,
      rating: body.rating,
      content: body.content,
    });
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMyReviews(@CurrentUser() user: AuthUser) {
    return this.reviewService.getMyReviews(user.id);
  }

  @Get('user/:userId')
  async getUserReviews(@Param('userId') userId: string) {
    return this.reviewService.getUserReviews(userId);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  async updateReview(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { rating?: number; content?: string },
  ) {
    return this.reviewService.updateReview({
      reviewId: id,
      userId: user.id,
      rating: body.rating,
      content: body.content,
    });
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteReview(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.reviewService.deleteReview({
      reviewId: id,
      userId: user.id,
    });
  }

  @Post(':id/like')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async toggleLike(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.reviewService.toggleLike({
      reviewId: id,
      userId: user.id,
    });
  }
}

