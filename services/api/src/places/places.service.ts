import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProtectedArea } from './entities/protected-area.entity';
import { Gate } from './entities/gate.entity';

@Injectable()
export class PlacesService {
  constructor(
    @InjectRepository(ProtectedArea)
    private paRepo: Repository<ProtectedArea>,
    @InjectRepository(Gate)
    private gateRepo: Repository<Gate>,
  ) {}

  findAllProtectedAreas() {
    return this.paRepo.find({ order: { name: 'ASC' } });
  }

  findGatesByProtectedArea(paId: string) {
    return this.gateRepo.find({ 
      where: { protectedArea: { id: paId } },
      order: { name: 'ASC' } 
    });
  }
}
