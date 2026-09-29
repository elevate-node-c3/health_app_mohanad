import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ISearch } from '../../common/interfaces/search.interface.js';
import type { Users } from './users.model.js';

@Entity()
export class Search implements ISearch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar')
  query: string;

  @Column('date')
  timestamp: Date;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (user: Users) => user.search)
  @JoinColumn({ name: 'userId' })
  user: Users;
}
