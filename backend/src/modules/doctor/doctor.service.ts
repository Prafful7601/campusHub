import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RedisService } from 'src/integrations/redis.service';
import { DoctorSchedule } from './doctor-schedule.entity';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(DoctorSchedule)
    private readonly doctorRepository: Repository<DoctorSchedule>,
    private readonly redisService: RedisService,
  ) {}

  async getSchedule(campusId: string): Promise<DoctorSchedule[]> {
    const cacheKey = `doctor:schedule:${campusId}`;
    const cached = await this.redisService.getJson<DoctorSchedule[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const schedules = await this.doctorRepository.find({
      where: { campusId },
      relations: ['zone'],
      order: { availableFrom: 'ASC' },
    });

    await this.redisService.setJson(cacheKey, schedules, 60);
    return schedules;
  }
}
