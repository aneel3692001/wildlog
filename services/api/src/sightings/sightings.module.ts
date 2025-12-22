import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { Sighting } from './entities/sighting.entity';
import { Media } from './entities/media.entity';
import { HotspotAggregate } from './entities/hotspot-aggregate.entity';
import { SightingsService } from './sightings.service';
import { SightingsController } from './sightings.controller';
import { SpeciesModule } from '../species/species.module';
import { PlacesModule } from '../places/places.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sighting, Media, HotspotAggregate]),
    BullModule.registerQueue({
      name: 'media-processing',
    }),
    SpeciesModule,
    PlacesModule,
  ],
  providers: [SightingsService],
  controllers: [SightingsController],
})
export class SightingsModule {}
