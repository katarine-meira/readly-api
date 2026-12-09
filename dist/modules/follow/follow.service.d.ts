import { PrismaService } from '../../prisma/prisma.service';
export declare class FollowService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    followUser(followerId: string, followingId: string): Promise<{
        id: string;
        followerId: string;
        followingId: string;
    }>;
    unfollowUser(followerId: string, followingId: string): Promise<{
        id: string;
        followerId: string;
        followingId: string;
    }>;
    getFollowers(userId: string): Promise<({
        follower: {
            id: string;
            email: string;
            name: string;
        };
    } & {
        id: string;
        followerId: string;
        followingId: string;
    })[]>;
    getFollowing(userId: string): Promise<({
        following: {
            id: string;
            email: string;
            name: string;
        };
    } & {
        id: string;
        followerId: string;
        followingId: string;
    })[]>;
}
