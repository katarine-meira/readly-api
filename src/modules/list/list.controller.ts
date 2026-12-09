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
import { ListVisibility } from '@prisma/client';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ListService } from './list.service';

@Controller('lists')
export class ListController {
  constructor(private readonly listService: ListService) {}

  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createList(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      name: string;
      description?: string;
      visibility?: ListVisibility;
    },
  ) {
    return this.listService.createList(user.id, body);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMyLists(@CurrentUser() user: AuthUser) {
    return this.listService.getMyLists(user.id);
  }

  @Get('user/:userId/public')
  async getPublicUserLists(@Param('userId') userId: string) {
    return this.listService.getPublicUserLists(userId);
  }

  @Patch(':listId')
  @UseGuards(AuthGuard)
  async updateList(
    @Param('listId') listId: string,
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      name?: string;
      description?: string;
      visibility?: ListVisibility;
    },
  ) {
    return this.listService.updateList({
      userId: user.id,
      listId,
      name: body.name,
      description: body.description,
      visibility: body.visibility,
    });
  }

  @Delete(':listId')
  @UseGuards(AuthGuard)
  async deleteList(
    @Param('listId') listId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.listService.deleteList({
      userId: user.id,
      listId,
    });
  }

  @Post(':listId/items')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async addMediaToList(
    @Param('listId') listId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { mediaId: string },
  ) {
    return this.listService.addMediaToList(user.id, listId, body.mediaId);
  }

  @Delete(':listId/items/:mediaId')
  @UseGuards(AuthGuard)
  async removeMediaFromList(
    @Param('listId') listId: string,
    @Param('mediaId') mediaId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.listService.removeMediaFromList(user.id, listId, mediaId);
  }
}

