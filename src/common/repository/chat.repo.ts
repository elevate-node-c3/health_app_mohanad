import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chat } from '../../database/models/chat.model.js';
import { baseRepo } from './base.repo.js';

@Injectable()
export class ChatRepo extends baseRepo<Chat> {
  constructor(
    @InjectRepository(Chat)
    chatRepository: Repository<Chat>,
  ) {
    super(chatRepository);
  }
}
