import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FollowService {
  constructor(private readonly prisma: PrismaService) {}

  async followUser(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestException('Você não pode seguir você mesmo');
    }

    const alreadyFollowing = await this.prisma.follows.findUnique({
      where: {
        followerId_followingId: { followerId, followingId },
      },
    });

    if (alreadyFollowing) {
      throw new BadRequestException('Você já segue esse usuário');
    }

    const follow = await this.prisma.follows.create({
      data: { followerId, followingId },
    });

    const follower = await this.prisma.user.findUnique({
      where: { id: followerId },
      select: { name: true },
    });

    await this.prisma.notification.create({
      data: {
        userId: followingId,
        actorId: followerId,
        type: 'FOLLOW',
        message: `${follower?.name || 'Alguém'} começou a seguir você`,
      },
    });

    return follow;
  }

  async unfollowUser(followerId: string, followingId: string) {
    const follow = await this.prisma.follows.findUnique({
      where: {
        followerId_followingId: { followerId, followingId },
      },
    });

    if (!follow) {
      throw new BadRequestException('Você não segue esse usuário');
    }

    return this.prisma.follows.delete({
      where: {
        followerId_followingId: { followerId, followingId },
      },
    });
  }

  async getFollowers(userId: string) {
    return this.prisma.follows.findMany({
      where: { followingId: userId },
      include: {
        follower: {
          select: { id: true, name: true, username: true, avatar: true },
        },
      },
    });
  }

  async getFollowing(userId: string) {
    return this.prisma.follows.findMany({
      where: { followerId: userId },
      include: {
        following: {
          select: { id: true, name: true, username: true, avatar: true },
        },
      },
    });
  }
}

