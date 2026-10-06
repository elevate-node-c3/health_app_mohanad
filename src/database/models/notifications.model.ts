import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { notifications } from '../../common/interfaces/notification.interface.js';
import { Users } from './users.model.js';

@Entity()
export class Notifications implements notifications {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (user: Users) => user.notifications)
  @JoinColumn({ name: 'userId' })
  user: Users;
  @Column({ type: 'date' })
  timestamp : Date
}
