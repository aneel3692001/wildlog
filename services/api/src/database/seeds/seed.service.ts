import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Species } from '../../species/entities/species.entity';
import { ProtectedArea } from '../../places/entities/protected-area.entity';
import { ProtectedAreaGate } from '../../places/entities/protected-area-gate.entity';
import { INDIAN_MAMMALS, PROTECTED_AREAS } from './initial-data';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Species)
    private speciesRepo: Repository<Species>,
    @InjectRepository(ProtectedArea)
    private paRepo: Repository<ProtectedArea>,
    @InjectRepository(ProtectedAreaGate)
    private gateRepo: Repository<ProtectedAreaGate>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedSpecies();
    await this.seedProtectedAreas();
  }

  private async seedSpecies() {
    const count = await this.speciesRepo.count();
    if (count > 0) return;

    console.log('Seeding species...');
    for (const s of INDIAN_MAMMALS) {
      await this.speciesRepo.save(this.speciesRepo.create(s));
    }
  }

  private async seedProtectedAreas() {
    const count = await this.paRepo.count();
    if (count > 0) return;

    console.log('Seeding protected areas and gates...');
    for (const paData of PROTECTED_AREAS) {
      const pa = await this.paRepo.save(this.paRepo.create({
        name: paData.name,
        state: paData.state,
      }));

      for (const gateName of paData.gates) {
        await this.gateRepo.save(this.gateRepo.create({
          name: gateName,
          protectedArea: pa,
        }));
      }
    }
  }
}
