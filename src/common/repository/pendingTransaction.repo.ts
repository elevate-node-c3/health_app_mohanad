import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PendingTransaction } from '../../database/models/pendingTransactions.model.js';
import { baseRepo } from './base.repo.js';

@Injectable()
export class PendingTransactionRepo extends baseRepo<PendingTransaction> {
  constructor(
    @InjectRepository(PendingTransaction)
    pendingTransactionRepository: Repository<PendingTransaction>,
  ) {
    super(pendingTransactionRepository);
  }
}
