import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { PaymentCard } from '../../database/models/paymentCard.model.js';

@Injectable()
export class PaymentCardRepo extends baseRepo<PaymentCard> {
  constructor(
    @InjectRepository(PaymentCard)
    paymentCardRepository: Repository<PaymentCard>,
  ) {
    super(paymentCardRepository);
  }
}
