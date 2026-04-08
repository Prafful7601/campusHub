import { Module } from '@nestjs/common';
import { FcmService } from 'src/integrations/fcm.service';
import { NotificationsService } from './notifications.service';

@Module({
  providers: [FcmService, NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
