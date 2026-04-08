import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campus } from './campus.entity';
import { CampusZone } from './campus-zone.entity';
import { CampusesController } from './campuses.controller';
import { CampusesService } from './campuses.service';

@Module({
  imports: [TypeOrmModule.forFeature([Campus, CampusZone])],
  controllers: [CampusesController],
  providers: [CampusesService],
  exports: [CampusesService, TypeOrmModule],
})
export class CampusesModule {}
