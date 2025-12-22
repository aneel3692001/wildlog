import { Controller, Post, Get, Body, UseGuards, Request, Param, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { SightingsService } from './sightings.service';
import { CreateSightingDto } from './dto/sighting.dto';
import { PresignUploadDto, ConfirmUploadDto } from './dto/media-upload.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RequestUser } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('sightings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sightings')
export class SightingsController {
  constructor(private readonly sightingsService: SightingsService) {}

  @Post()
  @ApiOperation({ summary: 'Log a new sighting' })
  create(@Body() createSightingDto: CreateSightingDto, @Request() req: { user: RequestUser }) {
    return this.sightingsService.create(createSightingDto, req.user);
  }

  // @Post(':id/media')
  // @UseInterceptors(FileInterceptor('file'))
  // @ApiConsumes('multipart/form-data')
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       file: { type: 'string', format: 'binary' },
  //     },
  //     },
  // })
  // @ApiOperation({ summary: 'Upload media for a sighting' })
  // uploadMedia(@Param('id') _id: string, @UploadedFile() _file: Express.Multer.File, @Request() _req: { user: RequestUser }) {
  //   // Legacy endpoint - to be deprecated
  //   throw new Error('Use presign/confirm flow instead');
  // }

  @Post(':id/media/presign')
  @ApiOperation({ summary: 'Get presigned URL for media upload' })
  presignMedia(
    @Param('id') id: string,
    @Body() dto: PresignUploadDto,
    @Request() req: { user: RequestUser },
  ) {
    return this.sightingsService.presignMedia(id, dto, req.user);
  }

  @Post(':id/media/confirm')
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
