import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Prescribtion } from '../../database/models/prescribtion.model.js';

@Injectable()
export class PrescribtionRepo extends baseRepo<Prescribtion> {
  constructor(
    @InjectRepository(Prescribtion)
    prescribtionRepository: Repository<Prescribtion>,
  ) {
    super(prescribtionRepository);
  }
}