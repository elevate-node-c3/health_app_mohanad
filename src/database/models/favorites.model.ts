import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { IFavorites } from '../../common/interfaces/favorite.interface.js';
import { Doctor } from './doctor.model.js';
import { Users } from './users.model.js';

@Entity()
export class Favorites implements IFavorites {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'date' })
  deletedAt: Date;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (user: Users) => user.favorites)
  @JoinColumn({ name: 'userId' })
  user: Users;

  @Column({ type: 'uuid' })
  doctorId: string;

  @ManyToOne('Doctor', (doctor: Doctor) => doctor.favorites)
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;
}
