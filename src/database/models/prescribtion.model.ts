import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { IPrescribtion } from '../../common/interfaces/prescribtion.interface.js';
import type { Appointment } from './appointments.model.js';
import type { Doctor } from './doctor.model.js';
import type { Users } from './users.model.js';

@Entity()
export class Prescribtion implements IPrescribtion {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ type: 'uuid' })
  doctorId: string;

  @ManyToOne('Doctor')
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users')
  @JoinColumn({ name: 'userId' })
  user: Users;

  @Column({ type: 'uuid' })
  appointmentId: string;

  @OneToOne(
    'Appointment',
    (appointment: Appointment) => appointment.presecribtion,
  )
  @JoinColumn({ name: 'appointmentId' })
  appointment: Appointment;

  @Column({ type: 'varchar' })
  presecribtion_url: string;
}