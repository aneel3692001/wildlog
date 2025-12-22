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
    return this.paRepo.find({ 
      select: ['id', 'name', 'type', 'state'],
      order: { name: 'ASC' } 
    });
  }

  findGatesByProtectedArea(paId: string) {
    return this.gateRepo.find({ 
      where: { protectedArea: { id: paId } },
      select: ['id', 'name'],
      order: { name: 'ASC' } 
    });
  }

  async findOne(id: string) {
    return this.paRepo.findOne({ where: { id } });
  }

  async findGate(id: string) {
    return this.gateRepo.findOne({ 
      where: { id }, 
      relations: ['protectedArea'] 
    });
  }

  async findContainingPA(lat: number, lng: number) {
    return this.paRepo.createQueryBuilder('pa')
      .where('ST_Contains(pa.boundary, ST_SetSRID(ST_Point(:lng, :lat), 4326))', { lng, lat })
      .getOne();
  }
}
