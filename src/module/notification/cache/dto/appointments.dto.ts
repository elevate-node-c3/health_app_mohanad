import { appointmentStatusEnum } from '../../../../common/enum/appointmentStatus.enum.js';
import { IAppointment } from '../../../../common/interfaces/appointment.interface.js';

export class appointmentsDTO implements Partial<IAppointment> {
  DoctorId: string;
  UserId: string;
  date: Date;
  scheduleId: string;
  status: appointmentStatusEnum;
}
