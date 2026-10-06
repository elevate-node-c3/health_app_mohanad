import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Clinic } from '../../database/models/clinic.model.js';

@Injectable()
export class ClinicRepo extends baseRepo<Clinic> {
  constructor(
    @InjectRepository(Clinic)
    clinicRepository: Repository<Clinic>,
  ) {
    super(clinicRepository);
  }
}
