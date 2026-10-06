import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Clinic } from '../../database/models/clinic.model.js';
import { Rating } from '../../database/models/rating.model.js';

@Injectable()
export class RatingRepo extends baseRepo<Rating> {
  constructor(
    @InjectRepository(Rating)
    ratingRepository: Repository<Rating>,
  ) {
    super(ratingRepository);
  }
}
