import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { PaymentMethod } from 'src/common/enums/payment-method.enum';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';
import { DeliveriesService } from 'src/modules/deliveries/deliveries.service';
import { NotificationsService } from 'src/modules/notifications/notifications.service';
import { Product } from 'src/modules/products/product.entity';
import { User } from 'src/modules/users/user.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';
import { WalletService } from 'src/modules/wallet/wallet.service';
import { RazorpayService } from 'src/integrations/razorpay.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Vendor)
    private readonly vendorsRepository: Repository<Vendor>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly walletService: WalletService,
    private readonly razorpayService: RazorpayService,
    private readonly deliveriesService: DeliveriesService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async listOrdersForUser(user: { sub: string; role: string; campusId: string }): Promise<Order[]> {
    const where =
      user.role === 'vendor'
        ? { campusId: user.campusId }
        : { studentId: user.sub };

    return this.ordersRepository.find({
      where,
      relations: ['items', 'vendor', 'delivery'],
      order: { createdAt: 'DESC' },
    });
  }

  async createOrder(currentUser: { sub: string; campusId: string }, dto: CreateOrderDto) {
    const vendor = await this.vendorsRepository.findOne({
      where: { id: dto.vendorId, campusId: currentUser.campusId },
      relations: ['zone'],
    });
    if (!vendor || !vendor.isOpen) {
      throw new BadRequestException('Vendor is not available');
    }

    const student = await this.usersRepository.findOne({
      where: { id: currentUser.sub },
      relations: ['wallet'],
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const products = await this.productsRepository.find({
      where: {
        id: In(dto.items.map((item) => item.productId)),
        vendorId: dto.vendorId,
        isAvailable: true,
      },
    });

    if (products.length !== dto.items.length) {
      throw new BadRequestException('One or more items are unavailable');
    }

    const orderItems = dto.items.map((itemDto) => {
      const product = products.find((entry) => entry.id === itemDto.productId);
      if (!product) {
        throw new BadRequestException('Product not found in vendor catalog');
      }

      const unitPrice = Number(product.price);
      const totalPrice = unitPrice * itemDto.quantity;
      return this.orderItemsRepository.create({
        productId: product.id,
        quantity: itemDto.quantity,
        unitPrice: unitPrice.toFixed(2),
        totalPrice: totalPrice.toFixed(2),
        instructions: itemDto.instructions,
        snapshot: {
          name: product.name,
          category: product.category,
          price: product.price,
        },
      });
    });

    const subtotal = orderItems.reduce((sum, item) => sum + Number(item.totalPrice), 0);
    const deliveryFee = dto.fulfillmentType === 'delivery' ? Number(vendor.deliveryFee) : 0;
    const platformFee = subtotal * 0.03;
    const total = subtotal + deliveryFee + platformFee;

    const order = this.ordersRepository.create({
      campusId: currentUser.campusId,
      studentId: currentUser.sub,
      vendorId: dto.vendorId,
      zoneId: dto.zoneId,
      type: dto.type,
      fulfillmentType: dto.fulfillmentType,
      paymentMethod: dto.paymentMethod,
      paymentStatus:
        dto.paymentMethod === PaymentMethod.Wallet
          ? PaymentStatus.Paid
          : PaymentStatus.Pending,
      subtotal: subtotal.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      platformFee: platformFee.toFixed(2),
      total: total.toFixed(2),
      notes: dto.notes,
      items: orderItems,
    });

    const savedOrder = await this.ordersRepository.save(order);

    let paymentOrder: unknown;
    if (dto.paymentMethod === PaymentMethod.Wallet) {
      await this.walletService.debit(
        currentUser.sub,
        total,
        savedOrder.id,
        `order_${savedOrder.id}`,
      );
    }

    if (dto.paymentMethod === PaymentMethod.Razorpay) {
      paymentOrder = await this.razorpayService.createOrder(
        Math.round(total * 100),
        `order_${savedOrder.id}`,
      );
    }

    return {
      order: await this.ordersRepository.findOne({
        where: { id: savedOrder.id },
        relations: ['items', 'vendor'],
      }),
      paymentOrder,
    };
  }

  async updateStatus(orderId: string, dto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: ['vendor', 'student', 'items'],
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    order.status = dto.status;

    if (dto.status === OrderStatus.Confirmed) {
      order.acceptedAt = new Date();
    }
    if (dto.status === OrderStatus.ReadyForPickup) {
      order.preparedAt = new Date();
      if (order.fulfillmentType === 'delivery') {
        await this.deliveriesService.createForOrder(order);
      }
    }
    if (dto.status === OrderStatus.Delivered) {
      order.deliveredAt = new Date();
    }

    const saved = await this.ordersRepository.save(order);

    await this.notificationsService.notifyUser(
      order.student?.fcmToken,
      'Order updated',
      `Order ${order.id.slice(0, 8)} is now ${dto.status.replace(/_/g, ' ')}`,
      { orderId: order.id, status: dto.status },
    );

    return saved;
  }
}
