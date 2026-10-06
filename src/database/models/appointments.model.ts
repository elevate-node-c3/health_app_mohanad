import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { IAppointment } from '../../common/interfaces/appointment.interface.js';
import { appointmentStatusEnum } from '../../common/enum/appointmentStatus.enum.js';
import type { transaction } from '../../common/interfaces/transactions.interface.js';
import type { Transactions } from './transactions.model.js';
import type { Schedule } from './schedule.model.js';
import type { IPrescribtion } from '../../common/interfaces/prescribtion.interface.js';
import type { Prescribtion } from './prescribtion.model.js';

@Entity()
export class Appointment implements IAppointment {
  @PrimaryGeneratedColumn('uuid')
  id?: string;
  @Column({ type: 'uuid' })
  UserId: string;
  @Column('date')
  date: Date;
  @Column('varchar')
  scheduleId: string;

  @ManyToOne('Schedule', (schedule: Schedule) => schedule.appointments)
  @JoinColumn({ name: 'scheduleId' })
  schedule: Schedule[];
  @Column({
    type: 'enum',
    enum: appointmentStatusEnum,
    default: appointmentStatusEnum.pending,
  })
  status: appointmentStatusEnum;
  @Column('uuid')
  doctorId: string;

  @OneToOne(
    'Transactions',
    (transactions: Transactions) => transactions.appointment,
  )
  @JoinColumn({ name: 'transactionId' })
  transaction: transaction;
  transactionId: string;

  @OneToOne(
    'Prescribtion',
    (prescribtion: Prescribtion) => prescribtion.appointment,
  )
  presecribtion: IPrescribtion;
}
