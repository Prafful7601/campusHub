import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CampusesService } from './campuses.service';

@ApiTags('Campuses')
@Controller({ path: 'campuses', version: '1' })
export class CampusesController {
  constructor(private readonly campusesService: CampusesService) {}

  @Get()
  async listCampuses() {
    return this.campusesService.listCampuses();
  }

  @Get(':campusId/zones')
  async listZones(@Param('campusId') campusId: string) {
    return this.campusesService.listZones(campusId);
  }
}
