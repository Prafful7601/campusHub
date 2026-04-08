import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisService } from 'src/integrations/redis.service';
import { NotificationsModule } from 'src/modules/notifications/notifications.module';
import { Order } from 'src/modules/orders/order.entity';
import { User } from 'src/modules/users/user.entity';
import { Delivery } from './delivery.entity';
import { DeliveryAssignmentService } from './delivery-assignment.service';
import { DeliveriesController } from './deliveries.controller';
import { DeliveriesService } from './deliveries.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Delivery, User, Order]),
    NotificationsModule,
  ],
  controllers: [DeliveriesController],
  providers: [DeliveriesService, DeliveryAssignmentService, RedisService],
  exports: [DeliveriesService],
})
export class DeliveriesModule {}
