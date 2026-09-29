import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { IDoctor } from '../interfaces/doctor.interface.js';
import { Doctor } from '../../database/models/doctor.model.js';

@Injectable()
export class DoctorRepo extends baseRepo<Doctor> {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {
    super(doctorRepository);
  }

  async searchTerms(searchTerm: string) {
    return await this.doctorRepository
      .createQueryBuilder('doctor')
      .addSelect('similarity(doctor.name, :term)', 'score')
      .where('doctor.name % :term', { term: searchTerm })
      .orderBy('score', 'DESC')
      .limit(10)
      .getRawAndEntities();
  }

  get GetRepository() {
    return this.doctorRepository;
  }
}
