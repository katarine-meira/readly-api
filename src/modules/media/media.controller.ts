import { Controller, Get, Param, Query } from '@nestjs/common';
import { MediaType } from '@prisma/client';
import { MediaService } from './media.service';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  async getAllMedias(@Query('type') type?: MediaType) {
    return this.mediaService.getAllMedias({ type });
  }

  @Get('trending')
  async getTrending() {
    return this.mediaService.getTrendingMedias();
  }

  @Get(':id')
  async getMediaById(@Param('id') id: string) {
    return this.mediaService.getMediaById(id);
  }
}

