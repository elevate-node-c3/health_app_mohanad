import { Injectable } from '@nestjs/common';
import { IAppointment } from '../../../common/interfaces/appointment.interface.js';
import { AppointmentRepo } from '../../../common/repository/appointment.repo.js';
import { In } from 'typeorm';
import { appointmentStatusEnum } from '../../../common/enum/appointmentStatus.enum.js';

@Injectable()
export class AppointmentsService {
  constructor(private readonly _appointmentRepo: AppointmentRepo) {}
  async updateAppointmentsStatus(appointments: IAppointment[]) {
    await this._appointmentRepo.update(
      {
        id: In(appointments.map((appointment) => appointment.id)),
      },
      {
        status: appointmentStatusEnum.completed,
      },
    );
  }
}
