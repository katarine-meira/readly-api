import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { FeedService } from './feed.service';

@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get()
  @UseGuards(AuthGuard)
  async getFeed(
    @CurrentUser() user: AuthUser,
    @Query('mode') mode?: 'following' | 'foryou',
    @Query('offset') offset?: string,
    @Query('limit') limit?: string,
  ) {
    return this.feedService.getFeed({
      userId: user.id,
      mode: mode === 'foryou' ? 'foryou' : 'following',
      offset: offset ? Number(offset) : 0,
      limit: limit ? Number(limit) : 15,
    });
  }
}
