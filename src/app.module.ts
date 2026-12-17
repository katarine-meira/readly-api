import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { MovieModule } from './modules/movie/movie.module';
import { BookModule } from './modules/book/book.module';
import { MediaModule } from './modules/media/media.module';
import { ReviewModule } from './modules/review/review.module';
import { ListModule } from './modules/list/list.module';
import { FollowModule } from './modules/follow/follow.module';
import { MediaUserModule } from './modules/media-user/media-user.module';
import { FeedModule } from './modules/feed/feed.module';
import { NotificationModule } from './modules/notification/notification.module';
import { ClubModule } from './modules/club/club.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || process.env.SECRET_JWT,
      signOptions: { expiresIn: '1d' },
    }),
    PrismaModule,
    UserModule,
    MovieModule,
    BookModule,
    MediaModule,
    ReviewModule,
    ListModule,
    FollowModule,
    MediaUserModule,
    FeedModule,
    NotificationModule,
    ClubModule,
  ],
})
export class AppModule {}

