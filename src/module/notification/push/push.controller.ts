import { Controller } from '@nestjs/common';
import { PushService } from './push.service.js';
import { EventPattern } from '@nestjs/microservices';
import { notificationEnum } from '../../../common/enum/event.enum.js';

@Controller('push')
export class PushController {
  constructor(private readonly pushService: PushService) {}

  @EventPattern(notificationEnum.push_cron)
  async upcomingAppointments(
    usersFCMs: {
      appointmentId: string;
      userFCM: string;
      userId: string;
    }[],
  ) {
    return await this.pushService.IncomingAppointment(usersFCMs);
  }
}
