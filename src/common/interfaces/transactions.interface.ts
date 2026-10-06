import { Users } from '../../database/models/users.model.js';
import { IAppointment } from './appointment.interface.js';
import { IPendingTransaction } from './pendingTransactions.interface.js';

export interface transaction {
  id?: string;
  pendingTransaction: IPendingTransaction;
  pendingTransactionId: string;
  status: string;
  date: Date;
}
