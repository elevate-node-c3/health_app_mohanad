import { Repository } from 'typeorm';
import { consultants } from '../../database/models/consultants.model.js';
import { baseRepo } from './base.repo.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';

@Injectable()
export class consultantsRepo extends baseRepo<consultants> {
  constructor(
    @InjectRepository(consultants)
    private readonly Repository: Repository<consultants>,
  ) {
    super(Repository);
  }

  get GetRepo() {
    return this.Repository;
  }
}
