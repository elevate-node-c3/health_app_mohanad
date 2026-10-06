import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { IMessage } from '../../common/interfaces/messages.interface.js';
import type { Chat } from './chat.model.js';

@Entity()
export class Messages implements IMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  chatId: string;

  @ManyToOne('Chat', (chat: Chat) => chat.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chatId' })
  chat: Chat;

  @Column({ type: 'text' })
  userMessage: string;

  @CreateDateColumn()
  timestamp: Date;
}
