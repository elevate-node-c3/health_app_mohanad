import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Schedule } from '../../database/models/schedule.model.js';
import { baseRepo } from './base.repo.js';

@Injectable()
export class ScheduleRepo extends baseRepo<Schedule> {
  constructor(
    @InjectRepository(Schedule)
    private readonly Repository: Repository<Schedule>,
  ) {
    super(Repository);
  }

  get GetRepo() {
    return this.Repository;
  }
}
