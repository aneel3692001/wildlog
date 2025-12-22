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
import { PlacesService } from '../places/places.service';

describe('SightingsService Stabilization', () => {
  let service: SightingsService;
  let speciesService: jest.Mocked<Partial<SpeciesService>>;
  let placesService: jest.Mocked<Partial<PlacesService>>;

  beforeEach(async () => {
    speciesService = {
      findOne: jest.fn(),
    };
    placesService = {
      findOne: jest.fn(),
      findGate: jest.fn(),
      findContainingPA: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SightingsService,
        { provide: getRepositoryToken(Sighting), useValue: { create: jest.fn(d => d), save: jest.fn(d => d) } },
        { provide: getRepositoryToken(Media), useValue: {} },
        { provide: getRepositoryToken(HotspotAggregate), useValue: {} },
        { provide: SpeciesService, useValue: speciesService },
        { provide: PlacesService, useValue: placesService },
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

  describe('Milestone 5 - Protected Area Rules', () => {
    it('should reject PA sighting missing mandatory fields', async () => {
      (speciesService.findOne as jest.Mock).mockResolvedValue({ id: '1' } as any);
      const dto = {
        speciesId: '1',
        count: 1,
        observedAt: new Date().toISOString(),
        isInsideProtectedArea: true,
        // missing protectedAreaId, gateId, safariSession
      };

      await expect(service.create(dto as any, { userId: '1' } as any)).rejects.toThrow(BadRequestException);
    });

    it('should reject outside sighting missing coordinates', async () => {
      (speciesService.findOne as jest.Mock).mockResolvedValue({ id: '1' } as any);
      const dto = {
        speciesId: '1',
        count: 1,
        observedAt: new Date().toISOString(),
        isInsideProtectedArea: false,
        // missing latitude/longitude
      };

      await expect(service.create(dto as any, { userId: '1' } as any)).rejects.toThrow(BadRequestException);
    });

    it('should reject outside sighting if coordinates are inside a PA boundary', async () => {
      (speciesService.findOne as jest.Mock).mockResolvedValue({ id: '1' } as any);
      (placesService.findContainingPA as jest.Mock).mockResolvedValue({ name: 'Kanha' } as any);
      
      const dto = {
        speciesId: '1',
        count: 1,
        observedAt: new Date().toISOString(),
        isInsideProtectedArea: false,
        latitude: 22.3,
        longitude: 80.6,
      };

      await expect(service.create(dto as any, { userId: '1' } as any)).rejects.toThrow(BadRequestException);
      expect((placesService.findContainingPA as jest.Mock)).toHaveBeenCalled();
    });
  });
});
