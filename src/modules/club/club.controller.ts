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
import { ClubType, ClubVisibility, MediaUserStatus } from '@prisma/client';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ClubService } from './club.service';

@Controller('clubs')
@UseGuards(AuthGuard)
export class ClubController {
  constructor(private readonly clubService: ClubService) {}

  @Get()
  async getMyClubs(@CurrentUser() user: AuthUser) {
    return this.clubService.getMyClubs(user.id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createClub(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      name: string;
      description?: string;
      type: ClubType;
      visibility?: ClubVisibility;
      evaluationCategories?: string[];
    },
  ) {
    return this.clubService.createClub(user.id, body);
  }

  @Post('join/:inviteToken')
  @HttpCode(HttpStatus.OK)
  async joinByInvite(
    @CurrentUser() user: AuthUser,
    @Param('inviteToken') inviteToken: string,
  ) {
    return this.clubService.joinByInvite(user.id, inviteToken);
  }

  @Post('join-code')
  @HttpCode(HttpStatus.OK)
  async joinByCode(
    @CurrentUser() user: AuthUser,
    @Body() body: { code: string },
  ) {
    return this.clubService.joinByCode(user.id, body.code);
  }

  @Get(':clubId')
  async getClubDetails(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
  ) {
    return this.clubService.getClubDetails(clubId, user.id);
  }

  @Patch(':clubId')
  async updateClub(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Body()
    body: {
      name?: string;
      description?: string;
      visibility?: ClubVisibility;
      evaluationCategories?: string[];
    },
  ) {
    return this.clubService.updateClub(clubId, user.id, body);
  }

  @Post(':clubId/members')
  @HttpCode(HttpStatus.CREATED)
  async addMember(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Body() body: { userId?: string; username?: string },
  ) {
    return this.clubService.addMember(clubId, user.id, body);
  }

  @Delete(':clubId/members/:memberUserId')
  async removeMember(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('memberUserId') memberUserId: string,
  ) {
    return this.clubService.removeMember(clubId, user.id, memberUserId);
  }

  @Post(':clubId/invite/regenerate')
  @HttpCode(HttpStatus.OK)
  async regenerateInvite(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
  ) {
    return this.clubService.regenerateInvite(clubId, user.id);
  }

  @Post(':clubId/chats')
  @HttpCode(HttpStatus.CREATED)
  async createChat(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Body() body: { name: string; emoji?: string; description?: string },
  ) {
    return this.clubService.createChat(clubId, user.id, body);
  }

  @Get(':clubId/chats/:chatId')
  async getChatMessages(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('chatId') chatId: string,
  ) {
    return this.clubService.getChatDetails(clubId, chatId, user.id);
  }

  @Delete(':clubId/chats/:chatId')
  async deleteChat(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('chatId') chatId: string,
  ) {
    return this.clubService.deleteChat(clubId, chatId, user.id);
  }

  @Post(':clubId/chats/:chatId/messages')
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('chatId') chatId: string,
    @Body() body: { content: string; hasSpoiler?: boolean },
  ) {
    return this.clubService.sendMessage(clubId, chatId, user.id, body);
  }

  @Post(':clubId/chats/:chatId/polls')
  @HttpCode(HttpStatus.CREATED)
  async createPoll(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('chatId') chatId: string,
    @Body()
    body: {
      question: string;
      options: { label: string; externalId?: string }[];
    },
  ) {
    return this.clubService.createPoll(clubId, chatId, user.id, body);
  }

  @Post(':clubId/polls/:pollId/vote')
  @HttpCode(HttpStatus.OK)
  async votePoll(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('pollId') pollId: string,
    @Body() body: { optionId: string },
  ) {
    return this.clubService.votePoll(clubId, pollId, user.id, body.optionId);
  }

  @Post(':clubId/cycles')
  @HttpCode(HttpStatus.CREATED)
  async createCycle(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Body()
    body: {
      externalId: string;
      startDate: string;
      durationDays?: number;
      expectedEndDate?: string;
      sessionDate?: string;
      evaluationCategories?: string[];
      milestones?: {
        title: string;
        description?: string;
        targetPart?: string;
        expectedDate?: string;
      }[];
    },
  ) {
    return this.clubService.createCycle(clubId, user.id, body);
  }

  @Patch(':clubId/cycles/:cycleId')
  async updateCycle(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
    @Body()
    body: {
      startDate?: string;
      durationDays?: number;
      expectedEndDate?: string;
      sessionDate?: string | null;
      evaluationMode?: 'OVERALL' | 'CATEGORIES';
      evaluationCategories?: string[];
    },
  ) {
    return this.clubService.updateCycle(clubId, cycleId, user.id, body);
  }

  @Delete(':clubId/cycles/:cycleId')
  async deleteCycle(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
  ) {
    return this.clubService.deleteCycle(clubId, cycleId, user.id);
  }

  @Post(':clubId/cycles/:cycleId/milestones')
  @HttpCode(HttpStatus.CREATED)
  async addMilestone(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
    @Body()
    body: {
      title: string;
      description?: string;
      targetPart?: string;
      expectedDate?: string;
    },
  ) {
    return this.clubService.addMilestone(clubId, cycleId, user.id, body);
  }

  @Patch(':clubId/cycles/:cycleId/milestones/:milestoneId')
  async updateMilestone(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
    @Param('milestoneId') milestoneId: string,
    @Body()
    body: {
      title?: string;
      description?: string;
      targetPart?: string;
      expectedDate?: string | null;
    },
  ) {
    return this.clubService.updateMilestone(
      clubId,
      cycleId,
      milestoneId,
      user.id,
      body,
    );
  }

  @Delete(':clubId/cycles/:cycleId/milestones/:milestoneId')
  async deleteMilestone(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
    @Param('milestoneId') milestoneId: string,
  ) {
    return this.clubService.deleteMilestone(
      clubId,
      cycleId,
      milestoneId,
      user.id,
    );
  }

  @Patch(':clubId/cycles/:cycleId/progress')
  async updateCycleProgress(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
    @Body() body: { status: MediaUserStatus },
  ) {
    return this.clubService.updateMemberProgress(
      clubId,
      cycleId,
      user.id,
      body.status,
    );
  }

  @Post(':clubId/cycles/:cycleId/close')
  @HttpCode(HttpStatus.OK)
  async closeCycle(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
  ) {
    return this.clubService.closeCycle(clubId, cycleId, user.id);
  }

  @Post(':clubId/cycles/:cycleId/evaluations')
  @HttpCode(HttpStatus.OK)
  async submitEvaluation(
    @CurrentUser() user: AuthUser,
    @Param('clubId') clubId: string,
    @Param('cycleId') cycleId: string,
    @Body()
    body: {
      overallRating: number;
      categoryScores?: Record<string, number>;
      reviewContent?: string;
    },
  ) {
    return this.clubService.submitEvaluation(clubId, cycleId, user.id, body);
  }
}

