import { IAppointment } from './appointment.interface.js';
import { IUser } from './user.interface.js';

export interface IPendingTransaction {
  id?: string;
  user: IUser;
  userId?: string;
  doctorId: string;
  cardId: string;
  amount: string;
  paymentIntentId: string | null;
  status: string;
  appointmentID?: string | null;
  appointment: IAppointment;
  date: Date;
}
