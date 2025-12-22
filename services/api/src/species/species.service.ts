import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Species } from './entities/species.entity';

@Injectable()
export class SpeciesService {
  constructor(
    @InjectRepository(Species)
    private speciesRepo: Repository<Species>,
  ) {}

  findAll() {
    return this.speciesRepo.find({ order: { commonName: 'ASC' } });
  }

  findOne(id: string) {
    return this.speciesRepo.findOne({ where: { id } });
  }
}
