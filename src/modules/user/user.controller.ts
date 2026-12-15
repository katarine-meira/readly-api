import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from '../../common/guards/auth.guard';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() body: { name: string; email: string; password: string },
  ) {
    const { user, token } = await this.userService.register(
      body.name,
      body.email,
      body.password,
    );
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token,
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { email: string; password: string }) {
    const { user, token } = await this.userService.login(
      body.email,
      body.password,
    );
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token,
    };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user: AuthUser) {
    return this.userService.getMe(user.id);
  }

  @Get('me/stats')
  @UseGuards(AuthGuard)
  async getMyStats(@CurrentUser() user: AuthUser) {
    return this.userService.getMyStats(user.id);
  }

  @Get('me/reading-goal')
  @UseGuards(AuthGuard)
  async getMyReadingGoal(@CurrentUser() user: AuthUser) {
    return this.userService.getMyReadingGoal(user.id);
  }

  @Patch('me/reading-goal')
  @UseGuards(AuthGuard)
  async upsertMyReadingGoal(
    @CurrentUser() user: AuthUser,
    @Body() body: { year: number; month?: number | null; target: number },
  ) {
    return this.userService.upsertMyReadingGoal(user.id, body);
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyProfile(
    @CurrentUser() user: AuthUser,
    @Body()
    body: { name: string; username?: string; bio?: string; avatar?: string },
  ) {
    return this.userService.updateMyProfile(user.id, body);
  }

  @Get()
  @UseGuards(AuthGuard)
  async searchUsers(
    @Query('search') search: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.userService.searchUsers({
      search,
      currentUserId: user.id,
    });
  }

  @Get(':id')
  async getPublicUserProfile(@Param('id') id: string) {
    return this.userService.getPublicUserProfile(id);
  }
}

