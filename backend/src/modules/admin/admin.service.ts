import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryStatus } from 'src/common/enums/delivery-status.enum';
import { VendorStatus } from 'src/common/enums/vendor-status.enum';
import { Delivery } from 'src/modules/deliveries/delivery.entity';
import { Order } from 'src/modules/orders/order.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';
import { User } from 'src/modules/users/user.entity';
import { UserRole } from 'src/common/enums/role.enum';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(Vendor)
    private readonly vendorsRepository: Repository<Vendor>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Delivery)
    private readonly deliveriesRepository: Repository<Delivery>,
  ) {}

  async getDashboard(campusId: string) {
    const [orders, vendors, activePartners, pendingVendors, activeDeliveries] =
      await Promise.all([
        this.ordersRepository.find({ where: { campusId } }),
        this.vendorsRepository.count({
          where: { campusId, status: VendorStatus.Approved },
        }),
        this.usersRepository.count({
          where: { campusId, role: UserRole.DeliveryPartner, isActive: true },
        }),
        this.vendorsRepository.count({
          where: { campusId, status: VendorStatus.PendingApproval },
        }),
        this.deliveriesRepository.count({
          where: { campusId, status: DeliveryStatus.Accepted },
        }),
      ]);

    const grossMerchandiseValue = orders.reduce(
      (sum, order) => sum + Number(order.total),
      0,
    );

    return {
      ordersToday: orders.length,
      approvedVendors: vendors,
      activeDeliveryPartners: activePartners,
      pendingVendorApprovals: pendingVendors,
      activeDeliveries,
      grossMerchandiseValue: grossMerchandiseValue.toFixed(2),
    };
  }
}
