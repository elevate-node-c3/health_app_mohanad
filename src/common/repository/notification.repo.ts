import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Notifications } from '../../database/models/notifications.model.js';

@Injectable()
export class NotificationRepo extends baseRepo<Notifications> {
  constructor(
    @InjectRepository(Notifications)
    notificationsRepository: Repository<Notifications>,
  ) {
    super(notificationsRepository);
  }
}
