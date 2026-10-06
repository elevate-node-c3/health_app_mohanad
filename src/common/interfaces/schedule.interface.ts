import { consultants } from '../../database/models/consultants.model.js';
import { schedulePeriodEnum } from '../enum/shedulePeriod.enum.js';
import { IAppointment } from './appointment.interface.js';

export interface ISchedule {
  id: string;
  period: schedulePeriodEnum;
  hour: Date;
  consultantId: string;
  consultant: consultants;
  appointments: IAppointment[];
}
