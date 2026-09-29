import { Users } from '../../database/models/users.model.js';
import { IAppointment } from './appointment.interface.js';

export interface transaction {
  id?: string;
  user: Users;
  userId?: string;
  doctorId: string;
  cardId: string;
  amount: string;
  status: string;
  transactionId?: string;
  appointmentID?: string | null;
  appointment: IAppointment;
  date: Date;
}
