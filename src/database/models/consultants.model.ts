import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { IConsultants } from '../../common/interfaces/consultants.interface.js';
import type { Clinic } from './clinic.model.js';
import type { Doctor } from './doctor.model.js';
import type { Schedule } from './schedule.model.js';

@Entity()
export class consultants implements IConsultants {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne('Doctor', (doctor: Doctor) => doctor.consultants)
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ type: 'uuid' })
  doctorId: string;

  @ManyToOne('Clinic', (clinic: Clinic) => clinic.consultants)
  @JoinColumn({ name: 'clinicId' })
  clinic: Clinic;

  @Column({ type: 'uuid' })
  clinicId: string;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'decimal' })
  fee: number;

  @OneToMany('Schedule', (schedule: Schedule) => schedule.consultant)
  schedules: Schedule[];
}
