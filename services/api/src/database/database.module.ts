import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Species } from '../species/entities/species.entity';
import { ProtectedArea } from '../places/entities/protected-area.entity';
import { ProtectedAreaGate } from '../places/entities/protected-area-gate.entity';
import { SeedService } from './seeds/seed.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Species, ProtectedArea, ProtectedAreaGate]),
  ],
  providers: [SeedService],
})
export class DatabaseModule {}
