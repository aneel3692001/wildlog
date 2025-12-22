import { Controller, Post, Get, Body, UseGuards, Request, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { SightingsService } from './sightings.service';
import { CreateSightingDto } from './dto/sighting.dto';
import { PresignUploadDto, ConfirmUploadDto } from './dto/media-upload.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VerifiedGuard } from '../auth/guards/verified.guard';
import { RequestUser } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('sightings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sightings')
export class SightingsController {
  constructor(private readonly sightingsService: SightingsService) {}

  @Post()
  @UseGuards(VerifiedGuard)
  @ApiOperation({ summary: 'Log a new sighting' })
  create(@Body() createSightingDto: CreateSightingDto, @Request() req: { user: RequestUser }) {
    return this.sightingsService.create(createSightingDto, req.user);
  }

  @Post(':id/media/presign')
  @UseGuards(VerifiedGuard)
  @ApiOperation({ summary: 'Get presigned URL for media upload' })
  presignMedia(
    @Param('id') id: string,
    @Body() dto: PresignUploadDto,
    @Request() req: { user: RequestUser },
  ) {
    return this.sightingsService.presignMedia(id, dto, req.user);
  }

  @Post(':id/media/confirm')
  @UseGuards(VerifiedGuard)
  @ApiOperation({ summary: 'Confirm media upload' })
  confirmMedia(
    @Param('id') id: string,
    @Body() dto: ConfirmUploadDto,
    @Request() req: { user: RequestUser },
  ) {
    return this.sightingsService.confirmMedia(id, dto, req.user);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get current user sightings' })
  findAllMy(@Request() req: { user: RequestUser }) {
    return this.sightingsService.findAllMy(req.user.userId);
  }

  @Get('hotspots')
  @ApiOperation({ summary: 'Get aggregated hotspots' })
  getHotspots(
    @Param('speciesId') speciesId?: string,
    @Param('window') window: '7d' | '30d' = '7d',
  ) {
    return this.sightingsService.getHotspots(speciesId, window);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get sighting details' })
  findOne(@Param('id') id: string) {
    return this.sightingsService.findOne(id);
  }
}
