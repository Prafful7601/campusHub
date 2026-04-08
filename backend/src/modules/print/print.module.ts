import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { S3Service } from 'src/integrations/s3.service';
import { PrintJob } from './print-job.entity';
import { PrintController } from './print.controller';
import { PrintService } from './print.service';

@Module({
  imports: [TypeOrmModule.forFeature([PrintJob])],
  controllers: [PrintController],
  providers: [PrintService, S3Service],
})
export class PrintModule {}
