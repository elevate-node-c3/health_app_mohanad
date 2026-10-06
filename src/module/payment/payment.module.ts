import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentCardRepo } from '../../common/repository/paymentCard.repo.js';
import { UsersRepo } from '../../common/repository/user.repo.js';
import { PaymentCard } from '../../database/models/paymentCard.model.js';
import { Users } from '../../database/models/users.model.js';
import { PaymentController } from './payment.controller.js';
import { PaymentService } from './payment.service.js';
import { PendingTransaction } from '../../database/models/pendingTransactions.model.js';
import { PendingTransactionRepo } from '../../common/repository/pendingTransaction.repo.js';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentCard, Users, PendingTransaction])],
  controllers: [PaymentController],
  providers: [PaymentService, PaymentCardRepo, PendingTransactionRepo, UsersRepo],
})
export class PaymentModule {}
