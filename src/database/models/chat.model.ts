import {
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Column,
  DeleteDateColumn,
} from 'typeorm';
import type { IChat } from '../../common/interfaces/chat.interface.js';
import type { Messages } from './messages.model.js';
import type { Responses } from './responses.model.js';
import type { Users } from './users.model.js';

@Entity()
export class Chat implements IChat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne('Users', (user: Users) => user.chats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: Users;

  @OneToMany('Messages', (message: Messages) => message.chat)
  messages: Messages[];

  @OneToMany('Responses', (response: Responses) => response.chat)
  responses: Responses[];

  @DeleteDateColumn({ type: 'date', nullable: true })
  deletedAt: Date | null;
}
