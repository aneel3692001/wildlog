import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Sighting } from './entities/sighting.entity';
import { SightingMedia } from './entities/sighting-media.entity';
import { HotspotAggregate } from './entities/hotspot-aggregate.entity';
import { CreateSightingDto } from './dto/sighting.dto';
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
