import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisService } from 'src/integrations/redis.service';
import { DoctorController } from './doctor.controller';
import { DoctorSchedule } from './doctor-schedule.entity';
import { DoctorService } from './doctor.service';

@Module({
  imports: [TypeOrmModule.forFeature([DoctorSchedule])],
  controllers: [DoctorController],
  providers: [DoctorService, RedisService],
})
export class DoctorModule {}
