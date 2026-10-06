import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';

import { Appointment } from '../../database/models/appointments.model.js';

@Injectable()
export class AppointmentRepo extends baseRepo<Appointment> {
  constructor(
    @InjectRepository(Appointment)
    appointmentRepository: Repository<Appointment>,
  ) {
    super(appointmentRepository);
  }
}
