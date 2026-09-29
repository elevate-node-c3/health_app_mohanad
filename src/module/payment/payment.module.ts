import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentCardRepo } from '../../common/repository/paymentCard.repo.js';
import { UsersRepo } from '../../common/repository/user.repo.js';
import { PaymentCard } from '../../database/models/paymentCard.model.js';
import { Users } from '../../database/models/users.model.js';
import { PaymentController } from './payment.controller.js';
import { PaymentService } from './payment.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentCard, Users])],
  controllers: [PaymentController],
  providers: [PaymentService, PaymentCardRepo, UsersRepo],
})
export class PaymentModule {}
