import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { transaction } from '../../common/interfaces/transactions.interface.js';
import type { Appointment } from './appointments.model.js';
import type { PendingTransaction } from './pendingTransactions.model.js';

@Entity()
export class Transactions implements transaction {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ type: 'varchar', default: 'pending' })
  status: string;


  @Column({ type: 'uuid', unique: true })
  pendingTransactionId: string;

  @OneToOne('PendingTransaction', { cascade: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pendingTransactionId' })
  pendingTransaction: PendingTransaction;

  @Column({ type: 'date' })
  date: Date;

  @OneToOne('Appointment', (appointment: Appointment) => appointment.transaction)
  appointment: Appointment;
}
