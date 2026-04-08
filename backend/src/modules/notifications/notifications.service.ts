import { Injectable } from '@nestjs/common';
import { FcmService } from 'src/integrations/fcm.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly fcmService: FcmService) {}

  async notifyUser(
    fcmToken: string | null | undefined,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<void> {
    if (!fcmToken) {
      return;
    }

    await this.fcmService.sendToToken({
      token: fcmToken,
      title,
      body,
      data,
    });
  }
}
