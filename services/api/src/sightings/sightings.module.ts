import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { Sighting } from './entities/sighting.entity';
import { SightingMedia } from './entities/sighting-media.entity';
import { HotspotAggregate } from './entities/hotspot-aggregate.entity';
import { SightingsService } from './sightings.service';
import { SightingsController } from './sightings.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sighting, SightingMedia, HotspotAggregate]),
    BullModule.registerQueue({
      name: 'media-processing',
    }),
  ],
  providers: [SightingsService],
  controllers: [SightingsController],
})
export class SightingsModule {}
