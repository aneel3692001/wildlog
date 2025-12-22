import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Sighting } from './entities/sighting.entity';
import { SightingMedia, MediaStatus } from './entities/sighting-media.entity';
import { HotspotAggregate } from './entities/hotspot-aggregate.entity';
import { CreateSightingDto } from './dto/sighting.dto';
import { PresignUploadDto, ConfirmUploadDto } from './dto/media-upload.dto';
import { User } from '../users/entities/user.entity';
import { StorageService } from '../storage/storage.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SightingsService {
  constructor(
    @InjectRepository(Sighting)
    private sightingsRepo: Repository<Sighting>,
    @InjectRepository(SightingMedia)
    private mediaRepo: Repository<SightingMedia>,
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

  async create(createSightingDto: CreateSightingDto, user: any) {
    const sighting = this.sightingsRepo.create({
      ...createSightingDto,
      user: { id: user.userId },
      species: { id: createSightingDto.speciesId },
      observedAt: new Date(createSightingDto.observedAt),
    });

    if (createSightingDto.latitude && createSightingDto.longitude) {
      sighting.location = {
        type: 'Point',
        coordinates: [createSightingDto.longitude, createSightingDto.latitude],
      };
    }

    if (createSightingDto.isInsideProtectedArea) {
      if (!createSightingDto.protectedAreaId || !createSightingDto.protectedAreaGateId) {
        throw new BadRequestException('Park and Gate are mandatory for sightings inside protected areas');
      }
      sighting.protectedArea = { id: createSightingDto.protectedAreaId } as any;
      sighting.protectedAreaGate = { id: createSightingDto.protectedAreaGateId } as any;
    }

    return this.sightingsRepo.save(sighting);
  }

  async addMedia(sightingId: string, file: Express.Multer.File) {
    const sighting = await this.sightingsRepo.findOne({ where: { id: sightingId } });
    if (!sighting) throw new BadRequestException('Sighting not found');

    const fileName = `originals/${uuidv4()}-${file.originalname}`;
    const url = await this.storageService.uploadFile(fileName, file.buffer, file.mimetype);

    const media = this.mediaRepo.create({
      sighting,
      originalUrl: url,
      mimeType: file.mimetype,
    });

    const savedMedia = await this.mediaRepo.save(media);

    // Queue for EXIF stripping and derivative generation
    await this.mediaQueue.add('process-media', {
      mediaId: savedMedia.id,
      fileName,
      mimeType: file.mimetype,
    });

    return savedMedia;
  }

  async presignMedia(sightingId: string, dto: PresignUploadDto, user: any) {
    const sighting = await this.sightingsRepo.findOne({
      where: { id: sightingId },
      relations: ['user'],
    });

    if (!sighting) throw new BadRequestException('Sighting not found');
    if (sighting.user.id !== user.userId) {
      throw new BadRequestException('Unauthorized - Sighting does not belong to you');
    }

    // Authenticated, verified users only
    const userEntity = await this.sightingsRepo.manager.getRepository('User').findOne({ where: { id: user.userId } }) as any;
    if (!userEntity || !userEntity.isVerified) {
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

  async confirmMedia(sightingId: string, dto: ConfirmUploadDto, user: any) {
    const sighting = await this.sightingsRepo.findOne({
      where: { id: sightingId },
      relations: ['user'],
    });

    if (!sighting) throw new BadRequestException('Sighting not found');
    if (sighting.user.id !== user.userId) {
      throw new BadRequestException('Unauthorized');
    }

    // Verify object exists in MinIO and size matches
    try {
      const bucket = this.storageService.getMediaBucket();
      const stats = await this.storageService.headObject(bucket, dto.objectKey);
      
      if (stats.size !== dto.sizeBytes) {
        throw new BadRequestException('File size mismatch');
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('File not found in storage. Please upload first.');
    }

    const media = this.mediaRepo.create({
      sighting,
      objectKey: dto.objectKey,
      mimeType: dto.contentType,
      sizeBytes: dto.sizeBytes,
      userId: user.userId,
    });

    const savedMedia = await this.mediaRepo.save(media);

    // Trigger server-side sanitize job
    await this.mediaQueue.add('process-media', {
      mediaId: savedMedia.id,
      objectKey: dto.objectKey,
      mimeType: dto.contentType,
    });

    return {
      mediaId: savedMedia.id,
      thumbStatus: 'pending',
      readUrl: `/api/v1/media/${savedMedia.id}`,
      createdAt: savedMedia.createdAt.toISOString(),
    };
  }

  async findAllMy(userId: string) {
    return this.sightingsRepo.find({
      where: { user: { id: userId } },
      relations: ['species', 'protectedArea', 'protectedAreaGate'],
      order: { observedAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    return this.sightingsRepo.findOne({
      where: { id },
      relations: ['species', 'protectedArea', 'protectedAreaGate', 'user'],
    });
  }
}
