import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { IResponse } from '../../common/interfaces/responses.interface.js';
import type { Chat } from './chat.model.js';

@Entity()
export class Responses implements IResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  chatId: string;

  @ManyToOne('Chat', (chat: Chat) => chat.responses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chatId' })
  chat: Chat;

  @Column({ type: 'text' })
  responseMessage: string;

  @CreateDateColumn()
  timestamp: Date;
}
