import { Body, Controller, Get, Patch, Post, Query, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserRole } from 'src/common/enums/role.enum';
import { VendorStatus } from 'src/common/enums/vendor-status.enum';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { VendorsService } from './vendors.service';

@ApiTags('Vendors')
@Controller({ path: 'vendors', version: '1' })
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Get()
  async list(@Query('campusId') campusId: string, @Query('type') type?: string) {
    return this.vendorsService.list(campusId, type);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  @Post()
  async create(@Body() dto: CreateVendorDto) {
    return this.vendorsService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  @Patch(':vendorId/status')
  async updateStatus(
    @Param('vendorId') vendorId: string,
    @Body('status') status: VendorStatus,
  ) {
    await this.vendorsService.updateStatus(vendorId, status);
    return { vendorId, status };
  }
}
