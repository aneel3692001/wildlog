import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Sighting, SightingLocationType, SafariSession } from './entities/sighting.entity';
import { Media, ProcessingStatus } from './entities/media.entity';
import { HotspotAggregate } from './entities/hotspot-aggregate.entity';
import { CreateSightingDto } from './dto/sighting.dto';
import { PresignUploadDto, ConfirmUploadDto } from './dto/media-upload.dto';
import { StorageService } from '../storage/storage.service';
import { RequestUser } from '../auth/interfaces/jwt-payload.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SightingsService {
  constructor(
    @InjectRepository(Sighting)
    private sightingsRepo: Repository<Sighting>,
    @InjectRepository(Media)
    private mediaRepo: Repository<Media>,
    @InjectRepository(HotspotAggregate)
    private hotspotRepo: Repository<HotspotAggregate>,
    @InjectQueue('media-processing')
    private mediaQueue: Queue,
    private storageService: StorageService,
  ) {}

  async getHotspots(speciesId?: string, window: string = '7d') {
    const query = this.hotspotRepo.createQueryBuilder('hotspot')
      .leftJoinAndSelect('hotspot.species', 'species')
      .leftJoinAndSelect('hotspot.protectedArea', 'pa')
      .leftJoinAndSelect('hotspot.protectedAreaGate', 'gate')
      .where('hotspot.dateWindow = :window', { window });

    if (speciesId) {
      query.andWhere('species.id = :speciesId', { speciesId });
    }

    return query.getMany();
  }

  async create(createSightingDto: CreateSightingDto, user: RequestUser) {
    const sighting = this.sightingsRepo.create({
      user: { id: user.userId },
      species: { id: createSightingDto.speciesId },
      count: createSightingDto.count || 1,
      sex: createSightingDto.sex,
      ageClass: createSightingDto.ageClass,
      behaviorTags: createSightingDto.behaviorTags,
      observedAt: new Date(createSightingDto.observedAt),
      notes: createSightingDto.notes,
      locationType: createSightingDto.isInsideProtectedArea ? SightingLocationType.PROTECTED_AREA : SightingLocationType.NON_PROTECTED,
      isInsideProtectedArea: createSightingDto.isInsideProtectedArea || false,
      safariSession: createSightingDto.safariSession as SafariSession,
    });

    if (createSightingDto.latitude && createSightingDto.longitude) {
      sighting.rawLat = createSightingDto.latitude;
      sighting.rawLng = createSightingDto.longitude;
      sighting.rawPoint = {
        type: 'Point',
        coordinates: [createSightingDto.longitude, createSightingDto.latitude],
      };

      // Set coarse public location if not inside a PA
      if (!createSightingDto.isInsideProtectedArea && !sighting.publicAreaLabel) {
        // Fallback: Use truncated coordinates as a coarse label until reverse geocoding is added
        const lat = createSightingDto.latitude.toFixed(1);
        const lng = createSightingDto.longitude.toFixed(1);
        sighting.publicAreaLabel = `Grid [${lat}, ${lng}]`;
      }
    }

    if (createSightingDto.isInsideProtectedArea) {
      if (!createSightingDto.protectedAreaId || !createSightingDto.protectedAreaGateId) {
        throw new BadRequestException('Park and Gate are mandatory for sightings inside protected areas');
      }
      // TypeORM partial entity references
      Object.assign(sighting, {
        protectedArea: { id: createSightingDto.protectedAreaId },
        gate: { id: createSightingDto.protectedAreaGateId },
      });
    }

    return this.sightingsRepo.save(sighting);
  }

  async presignMedia(sightingId: string, dto: PresignUploadDto, user: RequestUser) {
    const sighting = await this.sightingsRepo.findOne({
      where: { id: sightingId },
      relations: ['user'],
    });

    if (!sighting) throw new BadRequestException('Sighting not found');
    if (sighting.user.id !== user.userId) {
      throw new BadRequestException('Unauthorized - Sighting does not belong to you');
    }

    // Authenticated, verified users only
    const userEntity = await this.sightingsRepo.manager.getRepository('User').findOne({ where: { id: user.userId } });
    if (!userEntity || !(userEntity as { isVerified: boolean }).isVerified) {
      throw new BadRequestException('Email verification required for media uploads');
    }

    const mediaCount = await this.mediaRepo.count({
      where: { sighting: { id: sightingId } },
    });

    if (mediaCount >= 5) {
      throw new BadRequestException('Max 5 images per sighting allowed');
    }

    const fileExt = dto.contentType.split('/')[1].replace('jpeg', 'jpg');
    const objectKey = `uploads/${user.userId}/${sightingId}/${uuidv4()}.${fileExt}`;
    const bucket = this.storageService.getMediaBucket();

    const uploadUrl = await this.storageService.getPresignedUrl(
      bucket,
      objectKey,
      dto.contentType,
    );

    return {
      objectKey,
      uploadUrl,
      headers: {
        'Content-Type': dto.contentType,
      },
      expiresInSeconds: 300,
    };
  }

  async confirmMedia(sightingId: string, dto: ConfirmUploadDto, user: RequestUser) {
    const sighting = await this.sightingsRepo.findOne({
      where: { id: sightingId },
      relations: ['user'],
    });

    if (!sighting) throw new BadRequestException('Sighting not found');
    if (sighting.user.id !== user.userId) {
      throw new BadRequestException('Unauthorized');
    }

    const bucket = this.storageService.getMediaBucket();

    // Verify object exists in MinIO and size matches
    try {
      const stats = await this.storageService.headObject(bucket, dto.objectKey);
      
      if (Number(stats.size) !== dto.sizeBytes) {
        throw new BadRequestException('File size mismatch');
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('File not found in storage. Please upload first.');
    }

    const media = this.mediaRepo.create({
      sighting,
      user: { id: user.userId },
      bucket: bucket,
      objectKey: dto.objectKey,
      contentType: dto.contentType,
      sizeBytes: dto.sizeBytes,
      etag: dto.etag,
      sanitizeStatus: ProcessingStatus.PENDING,
      thumbStatus: ProcessingStatus.PENDING,
    });

    const savedMedia = await this.mediaRepo.save(media);

    // Trigger server-side sanitize job
    await this.mediaQueue.add('process-media', {
      mediaId: savedMedia.id,
      objectKey: dto.objectKey,
    });

    return {
      mediaId: savedMedia.id,
      thumbStatus: 'pending',
      readUrl: `/api/v1/media/${savedMedia.id}`,
      createdAt: savedMedia.createdAt.toISOString(),
    };
  }

  async findAllMy(userId: string) {
    const sightings = await this.sightingsRepo.find({
      where: { user: { id: userId } },
      relations: ['species', 'protectedArea', 'gate', 'media'],
      order: { observedAt: 'DESC' },
    });

    return sightings.map(s => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { rawLat, rawLng, rawPoint, ...safeSighting } = s;
      
      // Sanitize relations
      if (safeSighting.protectedArea) {
        safeSighting.protectedArea = {
          id: safeSighting.protectedArea.id,
          name: safeSighting.protectedArea.name,
          state: safeSighting.protectedArea.state,
        } as any;
      }
      if (safeSighting.gate) {
        safeSighting.gate = {
          id: safeSighting.gate.id,
          name: safeSighting.gate.name,
        } as any;
      }

      // Map media to public URLs
      if (safeSighting.media) {
        safeSighting.media = (safeSighting.media as any[]).map(m => ({
          id: m.id,
          thumbUrl: m.thumbUrl,
          sanitizeStatus: m.sanitizeStatus,
          thumbStatus: m.thumbStatus,
        })) as any;
      }
      
      return safeSighting;
    });
  }

  async findOne(id: string) {
    const sighting = await this.sightingsRepo.findOne({
      where: { id },
      relations: ['species', 'protectedArea', 'gate', 'user', 'media'],
    });

    if (sighting) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { rawLat, rawLng, rawPoint, ...safeSighting } = sighting;
      return safeSighting;
    }
    return null;
  }
}
