import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Delivery } from 'src/modules/deliveries/delivery.entity';
import { Order } from 'src/modules/orders/order.entity';
import { User } from 'src/modules/users/user.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [TypeOrmModule.forFeature([Order, Vendor, User, Delivery])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
