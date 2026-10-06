import { Inject, Injectable } from '@nestjs/common';
import { AppointmentRepo } from '../../common/repository/appointment.repo.js';
import { appointmentStatusEnum } from '../../common/enum/appointmentStatus.enum.js';
import { Between, In, LessThan } from 'typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { notificationEnum } from '../../common/enum/event.enum.js';
import { Cron } from '@nestjs/schedule';
import { getAppointmentsDateTimeRange } from './utils/getAppointmentsDateTimeRange.js';
import { UsersRepo } from '../../common/repository/user.repo.js';

@Injectable()
export class CronJobService {
  constructor(
    private readonly _appointmentsRepo: AppointmentRepo,
    @Inject('NOTIFICATION_SERVICE')
    private readonly _notification: ClientProxy,
    private readonly _userRepo: UsersRepo,
  ) {}

  @Cron('0 * * * *')
  async updateAppointmentsStatus() {
    const appointments = await this._appointmentsRepo.find({
      where: {
        status: appointmentStatusEnum.upcoming,
        date: LessThan(new Date()),
      },
    });

    this._notification.emit(notificationEnum.reschedule_cron, appointments);
  }

  @Cron('0 * * * *')
  async pushIncomingAppointments() {
    const { endDate, startDate } = getAppointmentsDateTimeRange(new Date());
    const appointments = await this._appointmentsRepo.find({
      where: {
        status: appointmentStatusEnum.upcoming,
        date: Between(new Date(startDate), new Date(endDate)),
      },
    });

    const requiredDate = (
      await Promise.all(
        appointments.map(async (appointment) => {
          const user = await this._userRepo.findOne(
            { id: appointment.UserId },
            { fcm: true },
          );
          if (!user?.fcm) return null;

          return {
            appointmentId: appointment.id!,
            userFCM: user.fcm,
            userId: appointment.UserId,
          };
        }),
      )
    ).filter(
      (
        recipient,
      ): recipient is {
        appointmentId: string;
        userFCM: string;
        userId: string;
      } => recipient !== null,
    );

    this._notification.emit(notificationEnum.push_cron, requiredDate);
  }
}
