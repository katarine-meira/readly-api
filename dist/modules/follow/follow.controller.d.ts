import { AuthUser } from '../../common/decorators/current-user.decorator';
import { FollowService } from './follow.service';
export declare class FollowController {
    private readonly followService;
    constructor(followService: FollowService);
    followUser(user: AuthUser, userId: string): Promise<{
        id: string;
        followerId: string;
        followingId: string;
    }>;
    unfollowUser(user: AuthUser, userId: string): Promise<{
        message: string;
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
