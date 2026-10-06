import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { question } from '../../common/interfaces/question.interface.js';
import { userGenderEnum } from '../../common/enum/user.Role.enum.js';
import type { Specialty } from './specialty.model.js';
import type { Users } from './users.model.js';

@Entity()
export class Question implements question {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ type: 'uuid' })
  specialityId: string;

  @ManyToOne('Specialty')
  @JoinColumn({ name: 'specialityId' })
  speciality: Specialty;

  @Column({ type: 'text' })
  concern: string;

  @Column({ type: 'text' })
  medical_symptons: string;

  @Column({ type: 'enum', enum: userGenderEnum })
  gender: userGenderEnum;

  @Column({ type: 'int' })
  age: number;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users')
  @JoinColumn({ name: 'userId' })
  user: Users;
}