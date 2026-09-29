import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Favorites } from '../../database/models/favorites.model.js';

@Injectable()
export class FavoritesRepo extends baseRepo<Favorites> {
  constructor(
    @InjectRepository(Favorites)
    clinicRepository: Repository<Favorites>,
  ) {
    super(clinicRepository);
  }
}
