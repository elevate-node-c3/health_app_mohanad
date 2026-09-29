import { Injectable } from '@nestjs/common';
import { NotificationService } from '../../../common/services/notification/notification.serivce.js';

@Injectable()
export class PushService {
  constructor(private readonly notificationService: NotificationService) {}
  async IncomingAppointment(
    AllData: {
      appointmentId: string;
      userFCM: string;
    }[],
  ) {
    AllData.map(async (data) => {
      return await this.notificationService.sendToUser({
        title: 'incoming appointment',
        body: 'you have an appointment today be ready',
        fcmToken: data.userFCM,
        data: data.appointmentId,
      });
    });
  }
}
