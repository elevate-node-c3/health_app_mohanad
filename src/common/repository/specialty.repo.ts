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
    const normalizedTerm = `%${searchTerm.trim()}%`;

    return await this.repository
      .createQueryBuilder('specialty')
      .where('LOWER(specialty.specialty_name) LIKE LOWER(:term)', {
        term: normalizedTerm,
      })
      .limit(10)
      .getRawAndEntities();
  }
}
