import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Transactions } from '../../database/models/transactions.model.js';

@Injectable()
export class TransactionRepo extends baseRepo<Transactions> {
  constructor(
    @InjectRepository(Transactions)
    transactionsRepository: Repository<Transactions>,
  ) {
    super(transactionsRepository);
  }
}
