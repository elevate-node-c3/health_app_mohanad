import { Controller } from '@nestjs/common';
import { AppointmentsService } from './appointments.service.js';
import { EventPattern } from '@nestjs/microservices';
import { notificationEnum } from '../../../common/enum/event.enum.js';
import { IAppointment } from '../../../common/interfaces/appointment.interface.js';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @EventPattern(notificationEnum.reschedule_cron)
  async updateAppointmentsStatus(appointments: IAppointment[]) {
    await this.appointmentsService.updateAppointmentsStatus(appointments);
  }
}
