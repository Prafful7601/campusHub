import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/role.enum';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto';
import { DeliveriesService } from './deliveries.service';

@ApiTags('Deliveries')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'deliveries', version: '1' })
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Roles(UserRole.DeliveryPartner, UserRole.Admin)
  @Get('jobs')
  async listJobs(@CurrentUser() user: { campusId: string }) {
    return this.deliveriesService.listCampusJobs(user.campusId);
  }

  @Roles(UserRole.DeliveryPartner)
  @Post(':deliveryId/accept')
  async accept(
    @Param('deliveryId') deliveryId: string,
    @CurrentUser() user: { sub: string },
  ) {
    return this.deliveriesService.acceptDelivery(deliveryId, user.sub);
  }

  @Roles(UserRole.DeliveryPartner, UserRole.Admin)
  @Patch(':deliveryId/status')
  async updateStatus(
    @Param('deliveryId') deliveryId: string,
    @Body() dto: UpdateDeliveryStatusDto,
  ) {
    return this.deliveriesService.updateStatus(deliveryId, dto.status);
  }
}
