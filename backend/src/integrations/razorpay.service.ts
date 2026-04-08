import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
const Razorpay = require('razorpay');

@Injectable()
export class RazorpayService {
  private readonly client: any;

  constructor(private readonly configService: ConfigService) {
    this.client = new Razorpay({
      key_id: this.configService.get<string>('razorpay.keyId'),
      key_secret: this.configService.get<string>('razorpay.keySecret'),
    });
  }

  async createOrder(amountInPaise: number, receipt: string): Promise<unknown> {
    return this.client.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      payment_capture: true,
    });
  }
}
