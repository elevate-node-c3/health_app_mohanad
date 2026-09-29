import { Injectable } from '@nestjs/common';
import { baseRepo } from './base.repo.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Specialty } from '../../database/models/specialty.model.js';

@Injectable()
export class SpecialtyRepo extends baseRepo<Specialty> {
  constructor(
    @InjectRepository(Specialty)
    Repository: Repository<Specialty>,
  ) {
    super(Repository);
  }

  async searchTerms(searchTerm: string) {
    return await this.repository
      .createQueryBuilder('specialty')
      .addSelect('similarity(specialty.name, :term)', 'score')
      .where('specialty.name % :term', { term: searchTerm })
      .orderBy('score', 'DESC')
      .limit(10)
      .getRawAndEntities();
  }
}
