import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { IDoctor } from '../../common/interfaces/doctor.interface.js';
import { Clinic } from './clinic.model.js';
import type { Rating } from './rating.model.js';
import type { consultants as ConsultantsEntity } from './consultants.model.js';
import { userGenderEnum } from '../../common/enum/user.Role.enum.js';
import type { IRating } from '../../common/interfaces/rating.interface.js';
import type { IFavorites } from '../../common/interfaces/favorite.interface.js';
import type { Favorites } from './favorites.model.js';
import { doctorSpecialty } from '../../common/enum/doctor.enum.js';
import type { doctorSpecialtyType } from '../../common/types/doctor.type.js';
import type { ISpecialties } from '../../common/interfaces/specialties.interface.js';
import { Specialty } from './specialty.model.js';

@Entity()
export class Doctor implements IDoctor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  photo: string;

  @Column({ type: 'varchar' })
  title: string;

  @OneToMany('Rating', (rating: Rating) => rating.doctor)
  ratings: IRating[];

  @OneToMany('Favorites', (favorite: Favorites) => favorite.doctor)
  favorites: IFavorites[];

  @ManyToOne('Specialty', () => Specialty)
  @JoinColumn({ name: 'specialtyId' })
  specialty: ISpecialties;

  specialtyId: string;

  @Column({ type: 'boolean', default: false })
  verified: boolean;

  @Column({ type: 'varchar' })
  area: string;

  @Column({ type: 'varchar' })
  university: string;

  @Column({ type: 'int' })
  years_of_experience: number;

  @Column({ type: 'int' })
  number_of_patients: number;

  @Column({ type: 'varchar' })
  subSpecialties: string;

  @ManyToOne('Clinic', () => Clinic)
  @JoinColumn({ name: 'defaultClinicId' })
  default_clinic: Clinic;

  @Column({ type: 'uuid', nullable: true })
  defaultClinicId: string | null;

  @OneToMany(
    'consultants',
    (consultant: ConsultantsEntity) => consultant.doctor,
  )
  consultants: ConsultantsEntity[];

  @Column({ type: 'uuid', nullable: true })
  defaultConsultantId: string | null;

  @Column({ type: 'decimal', precision: 3, scale: 2 })
  avg_rating: number;

  @Column({ type: 'enum', default: userGenderEnum.male, enum: userGenderEnum })
  gender: userGenderEnum;
}
