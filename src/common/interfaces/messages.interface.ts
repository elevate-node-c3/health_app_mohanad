import { IChat } from './chat.interface.js';

export interface IMessage {
  id?: string;
  chat: IChat;
  chatId: string;
  userMessage: string;
  timestamp: Date;
}
