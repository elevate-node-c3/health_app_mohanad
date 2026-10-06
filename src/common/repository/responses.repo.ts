import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Responses } from '../../database/models/responses.model.js';
import { baseRepo } from './base.repo.js';

@Injectable()
export class ResponsesRepo extends baseRepo<Responses> {
  constructor(
    @InjectRepository(Responses)
    responsesRepository: Repository<Responses>,
  ) {
    super(responsesRepository);
  }
}
