import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MediaType, MediaUserStatus } from '@prisma/client';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { MediaUserService } from './media-user.service';

@Controller('media-user')
export class MediaUserController {
  constructor(private readonly mediaUserService: MediaUserService) {}

  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async addMediaUserStatus(
    @CurrentUser() user: AuthUser,
    @Body() body: { mediaId: string; status: MediaUserStatus },
  ) {
    return this.mediaUserService.addMediaUserStatus({
      userId: user.id,
      mediaId: body.mediaId,
      status: body.status,
    });
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMyMediaStatuses(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: MediaUserStatus,
    @Query('type') type?: MediaType,
  ) {
    return this.mediaUserService.getMyMediaStatuses({
      userId: user.id,
      status,
      type,
    });
  }

  @Delete(':mediaId/:status')
  @UseGuards(AuthGuard)
  async removeMediaUserStatus(
    @CurrentUser() user: AuthUser,
    @Param('mediaId') mediaId: string,
    @Param('status') status: MediaUserStatus,
  ) {
    return this.mediaUserService.removeMediaUserStatus({
      userId: user.id,
      mediaId,
      status,
    });
  }
}

