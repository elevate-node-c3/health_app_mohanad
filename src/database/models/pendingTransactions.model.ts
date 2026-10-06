import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { IPendingTransaction } from '../../common/interfaces/pendingTransactions.interface.js';
import type { Appointment } from './appointments.model.js';
import type { Users } from './users.model.js';

@Entity()
export class PendingTransaction implements IPendingTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (user: Users) => user.pendingTransactions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: Users;

  @Column({ type: 'uuid' })
  doctorId: string;

  @Column({ type: 'uuid' })
  cardId: string;

  @Column({ type: 'varchar' })
  amount: string;

  @Column({ type: 'varchar', nullable: true })
  paymentIntentId: string | null;

  @Column({ type: 'varchar', default: 'pending' })
  status: string;

  @Column({ type: 'uuid', nullable: true })
  appointmentID: string | null;

  @ManyToOne('Appointment', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'appointmentID' })
  appointment: Appointment;

  @Column({ type: 'date' })
  date: Date;
}
