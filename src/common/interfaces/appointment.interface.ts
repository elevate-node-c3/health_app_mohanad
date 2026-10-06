import { Schedule } from '../../database/models/schedule.model.js';
import { appointmentStatusEnum } from '../enum/appointmentStatus.enum.js';
import { IPrescribtion } from './prescribtion.interface.js';
import { transaction } from './transactions.interface.js';

export interface IAppointment {
  id?: string;
  doctorId: string;
  UserId: string;
  userId?: string;
  scheduleId: string;
  schedule: Schedule[];
  date: Date;
  status: appointmentStatusEnum;
  transaction: transaction;
  transactionId?: string;
  presecribtion: IPrescribtion;

}
