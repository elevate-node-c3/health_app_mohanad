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

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;

  @Column({ type: 'uuid', nullable: true })
  userId?: string | null;

  @ManyToOne('Users', (user: Users) => user.search, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: Users;
}
