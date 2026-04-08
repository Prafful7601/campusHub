import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campus } from './campus.entity';
import { CampusZone } from './campus-zone.entity';

@Injectable()
export class CampusesService {
  constructor(
    @InjectRepository(Campus)
    private readonly campusesRepository: Repository<Campus>,
    @InjectRepository(CampusZone)
    private readonly zonesRepository: Repository<CampusZone>,
  ) {}

  async listCampuses(): Promise<Campus[]> {
    return this.campusesRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async listZones(campusId: string): Promise<CampusZone[]> {
    return this.zonesRepository.find({
      where: { campusId },
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
  }
}
