import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DoctorService } from './doctor.service';

@ApiTags('Doctor')
@Controller({ path: 'doctor', version: '1' })
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  @Get('schedule')
  async getSchedule(@Query('campusId') campusId: string) {
    return this.doctorService.getSchedule(campusId);
  }
}
