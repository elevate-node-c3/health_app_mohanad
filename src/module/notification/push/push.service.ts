import { Injectable } from '@nestjs/common';
import { NotificationService } from '../../../common/services/notification/notification.serivce.js';
import { NotificationRepo } from '../../../common/repository/notification.repo.js';

@Injectable()
export class PushService {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly notificationRepo: NotificationRepo,
  ) {}
  async IncomingAppointment(
    AllData: {
      appointmentId: string;
      userFCM: string;
      userId: string;
    }[],
  ) {
    await Promise.all(
      AllData.map((data) =>
        this.notificationService.sendToUser({
          title: 'incoming appointment',
          body: 'you have an appointment today be ready',
          fcmToken: data.userFCM,
          data: data.appointmentId,
        }),
      ),
    );
  }

  async favoritingADoctor({
    userId,
    doctorName,
  }: {
    userId: string;
    doctorName: string;
  }) {
    await this.notificationRepo.save({
      userId,
      title: 'favorite',
      content: `doctor ${doctorName} has been added to favorites`,
      timestamp: new Date(),
    });
  }
}
