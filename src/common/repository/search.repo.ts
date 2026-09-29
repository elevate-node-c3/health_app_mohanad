import { Injectable } from '@nestjs/common';
import { baseRepo } from './base.repo.js';
import { Repository } from 'typeorm';
import { Search } from '../../database/models/search.model.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class SearchRepo extends baseRepo<Search> {
  constructor(@InjectRepository(Search) searchRepository: Repository<Search>) {
    super(searchRepository);
  }
}
