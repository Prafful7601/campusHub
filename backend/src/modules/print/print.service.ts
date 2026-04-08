import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { S3Service } from 'src/integrations/s3.service';
import { PrintJob } from './print-job.entity';
import { CreatePrintUploadDto } from './dto/create-print-upload.dto';
import { CreatePrintJobDto } from './dto/create-print-job.dto';

@Injectable()
export class PrintService {
  constructor(
    @InjectRepository(PrintJob)
    private readonly printJobsRepository: Repository<PrintJob>,
    private readonly s3Service: S3Service,
  ) {}

  async createUploadUrl(
    currentUser: { sub: string; campusId: string },
    dto: CreatePrintUploadDto,
  ) {
    return this.s3Service.createPrintUploadUrl({
      campusId: currentUser.campusId,
      studentId: currentUser.sub,
      fileName: dto.fileName,
      contentType: dto.contentType,
    });
  }

  async createJob(currentUser: { sub: string; campusId: string }, dto: CreatePrintJobDto) {
    const printJob = this.printJobsRepository.create({
      campusId: currentUser.campusId,
      studentId: currentUser.sub,
      vendorId: dto.vendorId,
      fileKey: dto.fileKey,
      originalFilename: dto.originalFilename,
      copiesCount: dto.copiesCount,
      colorMode: dto.colorMode,
      paperSize: dto.paperSize,
      pageCount: dto.pageCount,
      pickupTime: dto.pickupTime ? new Date(dto.pickupTime) : null,
      estimatedCost: dto.estimatedCost,
      instructions: dto.instructions,
    });

    return this.printJobsRepository.save(printJob);
  }

  async listJobs(studentId: string): Promise<PrintJob[]> {
    return this.printJobsRepository.find({
      where: { studentId },
      order: { createdAt: 'DESC' },
    });
  }
}
