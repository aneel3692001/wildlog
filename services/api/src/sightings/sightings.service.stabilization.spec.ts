import { Test, TestingModule } from '@nestjs/testing';
import { SightingsService } from './sightings.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Sighting } from './entities/sighting.entity';
import { Media } from './entities/media.entity';
import { HotspotAggregate } from './entities/hotspot-aggregate.entity';
import { SpeciesService } from '../species/species.service';
import { StorageService } from '../storage/storage.service';
import { getQueueToken } from '@nestjs/bullmq';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('SightingsService Stabilization', () => {
  let service: SightingsService;
  let speciesService: jest.Mocked<Partial<SpeciesService>>;

  beforeEach(async () => {
    speciesService = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SightingsService,
        { provide: getRepositoryToken(Sighting), useValue: { create: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(Media), useValue: {} },
        { provide: getRepositoryToken(HotspotAggregate), useValue: {} },
        { provide: SpeciesService, useValue: speciesService },
        { provide: StorageService, useValue: {} },
        { provide: getQueueToken('media-processing'), useValue: {} },
      ],
    }).compile();

    service = module.get<SightingsService>(SightingsService);
  });

  it('should reject future dates', async () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    const dto = {
      speciesId: 'uuid',
      count: 1,
      observedAt: futureDate.toISOString(),
      isInsideProtectedArea: false,
    };

    await expect(service.create(dto as any, { userId: '1' } as any)).rejects.toThrow(BadRequestException);
  });

  it('should reject non-existent species', async () => {
    (speciesService.findOne as jest.Mock).mockResolvedValue(null);
    const dto = {
      speciesId: 'invalid-id',
      count: 1,
      observedAt: new Date().toISOString(),
      isInsideProtectedArea: false,
    };

    await expect(service.create(dto as any, { userId: '1' } as any)).rejects.toThrow(NotFoundException);
  });

  it('should reject invalid coordinates', async () => {
    (speciesService.findOne as jest.Mock).mockResolvedValue({ id: '1' } as any);
    const dto = {
      speciesId: '1',
      count: 1,
      observedAt: new Date().toISOString(),
      isInsideProtectedArea: false,
      latitude: 100, // Invalid lat
      longitude: 50,
    };

    await expect(service.create(dto as any, { userId: '1' } as any)).rejects.toThrow(BadRequestException);
  });
});
