import { Controller, Get, Param, Query, Res, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { StorageService } from '../storage/storage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Media, ProcessingStatus } from '../sightings/entities/media.entity';

@ApiTags('media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('media')
export class MediaController {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(Media)
    private readonly mediaRepo: Repository<Media>,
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

    const isProcessed = media.sanitizeStatus === ProcessingStatus.DONE;
    const bucket = isProcessed ? this.storageService.getDerivBucket() : media.bucket;
    const key = isProcessed ? media.sanitizedObjectKey : media.objectKey;

    if (!key) throw new NotFoundException('Media file not available');

    try {
      const stream = await this.storageService.getObjectStream(bucket, key);
      res.setHeader('Content-Type', media.contentType);
      stream.pipe(res);
    } catch (e) {
      throw new NotFoundException('File not found in storage');
    }
  }

  @Get(':mediaId/thumb')
  @ApiOperation({ summary: 'Stream media thumbnail securely' })
  async streamThumb(
    @Param('mediaId') mediaId: string,
    @Res() res: Response,
  ) {
    const media = await this.mediaRepo.findOne({
      where: { id: mediaId },
    });

    if (!media || !media.thumbObjectKey) throw new NotFoundException('Thumbnail not found');

    try {
      const stream = await this.storageService.getObjectStream(
        this.storageService.getDerivBucket(), 
        media.thumbObjectKey
      );
      res.setHeader('Content-Type', 'image/jpeg');
      stream.pipe(res);
    } catch (e) {
      throw new NotFoundException('Thumbnail file not found in storage');
    }
  }
}
