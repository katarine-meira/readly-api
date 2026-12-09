import { Module } from '@nestjs/common';
import { MediaUserController } from './media-user.controller';
import { MediaUserService } from './media-user.service';

@Module({
  controllers: [MediaUserController],
  providers: [MediaUserService],
})
export class MediaUserModule {}

