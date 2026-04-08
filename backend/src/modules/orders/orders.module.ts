import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RazorpayService } from 'src/integrations/razorpay.service';
import { DeliveriesModule } from 'src/modules/deliveries/deliveries.module';
import { NotificationsModule } from 'src/modules/notifications/notifications.module';
import { Product } from 'src/modules/products/product.entity';
import { User } from 'src/modules/users/user.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';
import { WalletModule } from 'src/modules/wallet/wallet.module';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Product, Vendor, User]),
    WalletModule,
    DeliveriesModule,
    NotificationsModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, RazorpayService],
  exports: [OrdersService],
})
export class OrdersModule {}
