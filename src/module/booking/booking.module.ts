import { Module } from '@nestjs/common';
import { BookingService } from './booking.service.js';
import { BookingController } from './booking.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from '../../database/models/doctor.model.js';
import { consultantsRepo } from '../../common/repository/consultants.repo.js';
import { DoctorRepo } from '../../common/repository/doctor.repo.js';
import { consultants } from '../../database/models/consultants.model.js';
import { ClinicRepo } from '../../common/repository/clinic.repo.js';
import { Clinic } from '../../database/models/clinic.model.js';
import { ScheduleRepo } from '../../common/repository/schedule.repo.js';
import { Schedule } from '../../database/models/schedule.model.js';
import { Prescribtion } from '../../database/models/prescribtion.model.js';
import { PrescribtionRepo } from '../../common/repository/prescribtion.repo.js';
import { PendingTransaction } from '../../database/models/pendingTransactions.model.js';
import { PendingTransactionRepo } from '../../common/repository/pendingTransaction.repo.js';
import { notificationFactory } from '../../common/factories/notification.factory.js';
import { Appointment } from '../../database/models/appointments.model.js';
import redisService from '../../common/services/redis/redis.service.js';
import { PaymentCard } from '../../database/models/paymentCard.model.js';
import { PaymentService } from '../payment/payment.service.js';
import { PaymentProvider } from '../../common/services/payment/payment.provider.js';
import { ConfigService } from '@nestjs/config';
import { Transactions } from '../../database/models/transactions.model.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Doctor,
      consultants,
      Appointment,
      Schedule,
      PaymentCard,
      Prescribtion,
      PendingTransaction,
      Transactions,
      PendingTransaction,
    ]),
    notificationFactory(),
  ],
  controllers: [BookingController],
  providers: [
    redisService,
    BookingService,
    consultantsRepo,
    DoctorRepo,
    ClinicRepo,
    ScheduleRepo,
    PrescribtionRepo,
    PendingTransactionRepo,
    PaymentService,
    PaymentProvider,
    ConfigService
  ],
})
export class BookingModule {}
