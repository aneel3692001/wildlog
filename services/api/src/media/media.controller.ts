import { Controller, Get, Param, Query, Res, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { StorageService } from '../storage/storage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SightingMedia } from '../sightings/entities/sighting-media.entity';

@ApiTags('media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('media')
export class MediaController {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(SightingMedia)
    private readonly mediaRepo: Repository<SightingMedia>,
  ) {}

  @Get(':mediaId')
  @ApiOperation({ summary: 'Stream media securely' })
  async streamMedia(
    @Param('mediaId') mediaId: string,
    @Res() res: Response,
  ) {
    const media = await this.mediaRepo.findOne({
      where: { id: mediaId },
    });

    if (!media) throw new NotFoundException('Media not found');

    const bucket = media.isProcessed 
      ? this.storageService.getDerivBucket() 
      : this.storageService.getMediaBucket();
    
    const key = media.isProcessed 
      ? media.mediumUrl.split('/').slice(1).join('/') // extract key from stored bucket/key
      : media.objectKey;

    if (!key) throw new NotFoundException('Media file not available');

    try {
      const stream = await this.storageService.getObjectStream(bucket, key);
      res.setHeader('Content-Type', media.mimeType);
      stream.pipe(res);
    } catch (error) {
      throw new NotFoundException('File not found in storage');
    }
  }

  @Get('stream')
  @ApiOperation({ summary: 'Stream media by key (internal use/proxy)' })
  async streamByKey(@Query('key') key: string, @Res() res: Response) {
    // This is used by getFileUrl which returns /api/v1/media/stream?key=...
    const [bucket, ...keyParts] = key.split('/');
    const objectKey = keyParts.join('/');

    try {
      const stream = await this.storageService.getObjectStream(bucket, objectKey);
      stream.pipe(res);
    } catch (error) {
      throw new NotFoundException('File not found');
    }
  }
}
