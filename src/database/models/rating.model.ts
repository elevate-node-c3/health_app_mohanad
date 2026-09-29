import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import type { Doctor } from './doctor.model.js';
import { IRating } from '../../common/interfaces/rating.interface.js';
import type { Users } from './users.model.js';

@Entity()
export class Rating implements IRating {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (user: Users) => user.ratings)
  @JoinColumn({ name: 'userId' })
  user: Users;

  @Column({ type: 'int' })
  rating: number;

  @Column({ type: 'varchar' })
  review: string;

  @Column({ type: 'uuid' })
  doctorId: string;

  @ManyToOne('Doctor', (doctor: Doctor) => doctor.ratings)
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;
}
