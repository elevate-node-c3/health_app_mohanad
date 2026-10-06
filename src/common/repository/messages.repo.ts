import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Messages } from '../../database/models/messages.model.js';
import { baseRepo } from './base.repo.js';

@Injectable()
export class MessagesRepo extends baseRepo<Messages> {
  constructor(
    @InjectRepository(Messages)
    messagesRepository: Repository<Messages>,
  ) {
    super(messagesRepository);
  }
}
