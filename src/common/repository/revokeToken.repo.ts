import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { revokeToken } from '../../database/models/revokeToken.model.js';

@Injectable()
export class RevokeTokenRepo extends baseRepo<revokeToken> {
  constructor(
    @InjectRepository(revokeToken)
    revokeTokenRepository: Repository<revokeToken>,
  ) {
    super(revokeTokenRepository);
  }
}
