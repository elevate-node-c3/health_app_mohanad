import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ISchedule } from '../../common/interfaces/schedule.interface.js';
import { schedulePeriodEnum } from '../../common/enum/shedulePeriod.enum.js';
import type { consultants } from './consultants.model.js';
import { IAppointment } from '../../common/interfaces/appointment.interface.js';
import type { Appointment } from './appointments.model.js';

@Entity()
export class Schedule implements ISchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column('varchar')
  consultantId: string;
  @ManyToOne('consultants', (consultants: consultants) => consultants.id)
  @JoinColumn({ name: 'consultantId' })
  consultant: consultants;
  @Column('date')
  hour: Date;
  @Column({ type: String, enum: schedulePeriodEnum })
  period: schedulePeriodEnum;
  @Column('varchar')
  clinicId: string;
  @Column('varchar')
  doctorId: string;
  @OneToMany('Appointment', (appointment: Appointment) => appointment.schedule)
  appointments: IAppointment[];
}
