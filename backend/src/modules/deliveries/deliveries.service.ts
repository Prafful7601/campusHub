import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryStatus } from 'src/common/enums/delivery-status.enum';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { NotificationsService } from 'src/modules/notifications/notifications.service';
import { Order } from 'src/modules/orders/order.entity';
import { Delivery } from './delivery.entity';
import { DeliveryAssignmentService } from './delivery-assignment.service';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectRepository(Delivery)
    private readonly deliveriesRepository: Repository<Delivery>,
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    private readonly assignmentService: DeliveryAssignmentService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createForOrder(order: Order): Promise<Delivery> {
    const existing = await this.deliveriesRepository.findOne({
      where: { orderId: order.id },
    });
    if (existing) {
      return existing;
    }

    const delivery = this.deliveriesRepository.create({
      orderId: order.id,
      campusId: order.campusId,
      pickupZoneId: order.vendor.zoneId,
      dropZoneId: order.zoneId,
      earningAmount: (Number(order.deliveryFee) * 0.7).toFixed(2),
      routeScore: '0.00',
    });

    const bestPartner = await this.assignmentService.selectBestPartner(
      order.campusId,
      order.vendor.zoneId,
      order.zoneId,
    );

    if (bestPartner) {
      delivery.partnerId = bestPartner.partner.id;
      delivery.status = DeliveryStatus.Assigned;
      delivery.routeScore = bestPartner.score.toFixed(2);
      delivery.assignedAt = new Date();
    }

    const saved = await this.deliveriesRepository.save(delivery);

    if (bestPartner?.partner.fcmToken) {
      await this.notificationsService.notifyUser(
        bestPartner.partner.fcmToken,
        'New delivery assigned',
        `Pickup order ${order.id.slice(0, 8)} from ${order.vendor.name}`,
        { deliveryId: saved.id, orderId: order.id },
      );
    }

    return saved;
  }

  async listCampusJobs(campusId: string): Promise<Delivery[]> {
    return this.deliveriesRepository.find({
      where: [
        { campusId, status: DeliveryStatus.PendingAssignment },
        { campusId, status: DeliveryStatus.Assigned },
      ],
      relations: ['order', 'partner'],
      order: { createdAt: 'DESC' },
    });
  }

  async acceptDelivery(deliveryId: string, partnerId: string): Promise<Delivery> {
    const delivery = await this.deliveriesRepository.findOne({
      where: { id: deliveryId },
      relations: ['order', 'partner'],
    });
    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    delivery.partnerId = partnerId;
    delivery.status = DeliveryStatus.Accepted;
    delivery.assignedAt = delivery.assignedAt ?? new Date();
    const saved = await this.deliveriesRepository.save(delivery);
    await this.assignmentService.invalidatePartnerLoad(partnerId);
    return saved;
  }

  async updateStatus(deliveryId: string, status: DeliveryStatus): Promise<Delivery> {
    const delivery = await this.deliveriesRepository.findOne({
      where: { id: deliveryId },
      relations: ['order', 'partner', 'order.student'],
    });
    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    delivery.status = status;
    if (status === DeliveryStatus.PickedUp) {
      delivery.pickedUpAt = new Date();
      delivery.order.status = OrderStatus.OutForDelivery;
      await this.ordersRepository.save(delivery.order);
    }
    if (status === DeliveryStatus.Delivered) {
      delivery.deliveredAt = new Date();
      delivery.order.status = OrderStatus.Delivered;
      delivery.order.deliveredAt = new Date();
      await this.ordersRepository.save(delivery.order);
    }

    const saved = await this.deliveriesRepository.save(delivery);
    if (saved.partnerId) {
      await this.assignmentService.invalidatePartnerLoad(saved.partnerId);
    }

    if (delivery.order.student?.fcmToken) {
      await this.notificationsService.notifyUser(
        delivery.order.student.fcmToken,
        'Delivery updated',
        `Order ${delivery.order.id.slice(0, 8)} is now ${status.replace(/_/g, ' ')}`,
        { deliveryId: delivery.id, orderId: delivery.orderId },
      );
    }

    return saved;
  }
}
