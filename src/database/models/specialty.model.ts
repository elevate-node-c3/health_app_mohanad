import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ISpecialties } from '../../common/interfaces/specialties.interface.js';
import type { Doctor } from './doctor.model.js';

@Entity()
export class Specialty implements ISpecialties {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  specialty_name: string;

  @OneToMany('Doctor', (doctor: Doctor) => doctor.specialty)
  doctors: Doctor[];
}
