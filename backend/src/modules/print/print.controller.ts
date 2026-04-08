import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CreatePrintJobDto } from './dto/create-print-job.dto';
import { CreatePrintUploadDto } from './dto/create-print-upload.dto';
import { PrintService } from './print.service';

@ApiTags('Print')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'print', version: '1' })
export class PrintController {
  constructor(private readonly printService: PrintService) {}

  @Post('upload-url')
  async createUploadUrl(
    @CurrentUser() user: { sub: string; campusId: string },
    @Body() dto: CreatePrintUploadDto,
  ) {
    return this.printService.createUploadUrl(user, dto);
  }

  @Post('jobs')
  async createJob(
    @CurrentUser() user: { sub: string; campusId: string },
    @Body() dto: CreatePrintJobDto,
  ) {
    return this.printService.createJob(user, dto);
  }

  @Get('jobs')
  async listJobs(@CurrentUser() user: { sub: string }) {
    return this.printService.listJobs(user.sub);
  }
}
