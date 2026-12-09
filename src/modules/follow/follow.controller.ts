import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { FollowService } from './follow.service';

@Controller('follow')
export class FollowController {
  constructor(private readonly followService: FollowService) {}

  @Post(':userId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async followUser(
    @CurrentUser() user: AuthUser,
    @Param('userId') userId: string,
  ) {
    return this.followService.followUser(user.id, userId);
  }

  @Delete(':userId')
  @UseGuards(AuthGuard)
  async unfollowUser(
    @CurrentUser() user: AuthUser,
    @Param('userId') userId: string,
  ) {
    await this.followService.unfollowUser(user.id, userId);
    return { message: 'Usuário deixou de ser seguido' };
  }

  @Get(':userId/followers')
  async getFollowers(@Param('userId') userId: string) {
    return this.followService.getFollowers(userId);
  }

  @Get(':userId/following')
  async getFollowing(@Param('userId') userId: string) {
    return this.followService.getFollowing(userId);
  }
}

