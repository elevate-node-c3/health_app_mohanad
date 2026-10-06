import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Users } from './users.model.js';
import { IRevokeToken } from '../../common/interfaces/revokenToken.interface.js';

@Entity()
export class revokeToken implements IRevokeToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (user: Users) => user.id)
  @JoinColumn({ name: 'userId' })
  user: Users;

  @Column('varchar')
  token: string;

  @Column('date')
  expiresIn: Date;
}
