import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { IClinic } from '../../common/interfaces/clinic.interface.js';
import { clinicSchedule } from '../../common/types/schedule.types.js';
import { clinicEnum } from '../../common/enum/clinic.enum.js';
import type { clinicType } from '../../common/types/clinic.type.js';
import type { consultants as ConsultantsEntity } from './consultants.model.js';

@Entity()
export class Clinic implements IClinic {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'varchar' })
  name: string;
  @Column('varchar', { array: true, default: {} })
  schedule: clinicSchedule[];
  @Column({ type: 'enum', enum: clinicEnum, default: clinicEnum.clinic })
  clinicType: clinicType;

  @Column({ type: 'varchar' })
  government: string;
  @Column({ type: 'varchar' })
  city: string;
  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  location: {
    type: 'Point';
    coordinates: [number, number];
  };

  @Column({ type: 'varchar' })
  consultation_fee: string;

  @Column({ type: 'boolean' })
  active: boolean;

  @OneToMany(
    'consultants',
    (consultant: ConsultantsEntity) => consultant.clinic,
  )
  consultants: ConsultantsEntity[];
}
