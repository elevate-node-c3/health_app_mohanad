import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { transaction } from '../../common/interfaces/transactions.interface.js';
import type { Users } from './users.model.js';
import type { IAppointment } from '../../common/interfaces/appointment.interface.js';
import type { Appointment } from './appointments.model.js';

@Entity()
export class Transactions implements transaction {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (users: Users) => users.transactions)
  @JoinColumn({ name: 'userId' })
  user: Users;

  @Column({ type: 'uuid' })
  doctorId: string;

  @Column({ type: 'uuid' })
  cardId: string;

  @Column({ type: 'varchar' })
  amount: string;

  @Column({ type: 'varchar', default: 'pending' })
  status: string;

  @Column({ type: 'uuid' })
  transactionId: string;

  @Column({ type: 'uuid', nullable: true })
  appointmentID: string | null;

  @Column({ type: 'date' })
  date: Date;

  @OneToOne(
    'Appointment',
    (appointment: Appointment) => appointment.transaction,
  )
  appointment: IAppointment;
}
