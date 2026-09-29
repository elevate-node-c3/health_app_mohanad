import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Users } from '../../database/models/users.model.js';

@Injectable()
export class UsersRepo extends baseRepo<Users> {
  constructor(
    @InjectRepository(Users)
    usersRepository: Repository<Users>,
  ) {
    super(usersRepository);
  }
}
