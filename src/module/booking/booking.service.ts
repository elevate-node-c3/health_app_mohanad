import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DoctorRepo } from '../../common/repository/doctor.repo.js';
import { consultantsRepo } from '../../common/repository/consultants.repo.js';
import { ClinicRepo } from '../../common/repository/clinic.repo.js';
import { In, MoreThanOrEqual } from 'typeorm';
import { consultants } from '../../database/models/consultants.model.js';
import { ScheduleRepo } from '../../common/repository/schedule.repo.js';
import { bookingDTO } from './dto/booking.dto.js';
import { AppointmentRepo } from '../../common/repository/appointment.repo.js';
import { schedulePeriodEnum } from '../../common/enum/shedulePeriod.enum.js';
import { appointmentStatusEnum } from '../../common/enum/appointmentStatus.enum.js';
import { IUser } from '../../common/interfaces/user.interface.js';
import redisService from '../../common/services/redis/redis.service.js';
import { cacheEnum } from '../../common/enum/cache.enum.js';
import { ClientProxy } from '@nestjs/microservices';
import { notificationEnum } from '../../common/enum/event.enum.js';
import { PaymentCardRepo } from '../../common/repository/paymentCard.repo.js';
import { confirmBookingDTO } from './dto/confirmBooking.dto.js';
import { PaymentService as payment } from '../../common/services/payment/payment.service.js';
import { getUserBookingFilterDTO } from './dto/getUserBookingFilter.dto.js';
import { TransactionRepo } from '../../common/repository/transaction.repo.js';
import { rescheduleAppointmentDTO } from './utils/rescheduleAppointment.dto.js';
import { PrescribtionRepo } from '../../common/repository/prescribtion.repo.js';
import { PendingTransactionRepo } from '../../common/repository/pendingTransaction.repo.js';
import { ISchedule } from '../../common/interfaces/schedule.interface.js';

@Injectable()
export class BookingService {
  constructor(
    private readonly _doctorRepo: DoctorRepo,
    private readonly _consultantRepo: consultantsRepo,
    private readonly _clinicRepo: ClinicRepo,
    private readonly _scheduleRepo: ScheduleRepo,
    private readonly _appointmentRepo: AppointmentRepo,
    private readonly _cacheServices: redisService,
    private readonly _paymentCardsRepo: PaymentCardRepo,
    private readonly _paymentService: payment,
    private readonly _transactionRepo: TransactionRepo,
    private readonly _pendingTransactionRepo: PendingTransactionRepo,
    private readonly _prescriptionRepo: PrescribtionRepo,
    private readonly _: PaymentCardRepo,

    @Inject('NOTIFICATION_SERVICE') private readonly _notification: ClientProxy,
  ) {}

  async getDoctorById(id: string) {
    const doctor = await this._doctorRepo.findOne({ id });
    const consultants = await this._consultantRepo.find({
      where: { doctorId: doctor!.id },
      relations: {
        clinic: true,
        schedules: true,
      },
    });

    // booked appointments
    const bookedScheduleIds = consultants.flatMap((consultant) =>
      consultant.schedules.map((schedule) => schedule.id),
    );

    const appointments = await this._appointmentRepo.find({
      where: {
        status: appointmentStatusEnum.upcoming,
        scheduleId: In(bookedScheduleIds),
        date: MoreThanOrEqual(new Date()),
      },
    });

    return {
      doctor,
      consultants,
      appointments,
    };
  }

  async booking(dto: bookingDTO) {
    const { date, user, scheduleId } = dto;

    // check if there is any appointment
    let appointment = await this._appointmentRepo.findOne({
      date,
      scheduleId,
    });

    if (appointment)
      throw new BadRequestException('this appointment has been booked');

    const schedule = await this._scheduleRepo.findOne({
      id: scheduleId,
    });

    if (!schedule) throw new NotFoundException();

    const consultant = await this._consultantRepo.findOne({
      id: schedule.consultantId,
    });

    this._notification.emit(notificationEnum.appointment, {
      date,
      doctorId: schedule.doctorId,
      status: appointmentStatusEnum.pending,
      scheduleId: schedule?.id,
      UserId: user.id,
      doctor_fee: consultant?.fee,
    });

    return {
      message: 'please confirm your payment',
      scheduleId: schedule?.id,
    };
  }

  async confirmBooking(dto: confirmBookingDTO, user: IUser) {
    const { cardId, scheduleId } = dto;
    const cachedAppointments = await this._cacheServices.getKey({
      key: this._cacheServices.cacheKey({
        filter: scheduleId,
        subject: cacheEnum.appointment,
      }),
    });

    if (!cachedAppointments)
      throw new BadRequestException('failed to book the appointment');

    const { date, doctorId, status, UserId, doctor_fee } = cachedAppointments;
    if (user.id != UserId) throw new BadRequestException();

    const card = await this._paymentCardsRepo.findOne({ id: cardId });
    if (!card) throw new NotFoundException();

    const paymentIntent = await this._paymentService.createPaymentIntent({
      amount: Number(doctor_fee),
      providerCustomerId: card.providerCustomerId,
      providerPaymentMethodId: card.providerPaymentMethodId,
    });

    if (paymentIntent.status == 'succeeded') {
      const appointment = await this._appointmentRepo.save({
        date,
        status: appointmentStatusEnum.upcoming,
        UserId,
        scheduleId,
        doctorId,
      });

      const pendingTransaction = await this._pendingTransactionRepo.save({
        userId: UserId,
        doctorId,
        cardId: card.id,
        amount: String(doctor_fee),
        appointmentID: appointment.id!,
        date: new Date(),
        paymentIntentId: paymentIntent.id,
        status: 'succeed',
      });

      await this._transactionRepo.save({
        pendingTransactionId: pendingTransaction.id!,
        status: 'succeed',
        date: new Date(),
      });

      await this._cacheServices.deleteKey({
        key: this._cacheServices.cacheKey({
          filter: scheduleId,
          subject: cacheEnum.appointment,
        }),
      });
    } else {
      throw new InternalServerErrorException('failed to confirm your payment');
    }

    return { message: 'appointment booked successfully' };
  }

  async getUserBookings(filter: getUserBookingFilterDTO, user: IUser) {
    const appointments = await this._appointmentRepo.find({
      where: {
        UserId: user.id,
        status: filter?.status == 'ALL' ? undefined : filter?.status,
      },
      order: {
        date: 'desc',
      },
      relations: {
        presecribtion: true,
      },
    });

    return {
      appointments,
    };
  }

  async reschedule(dto: rescheduleAppointmentDTO) {
    // get appointment
    const { date, doctorId, UserId, appointmentId, rescheduleDate } = dto;
    const appointment = await this._appointmentRepo.findOne({
      date,
      doctorId,
      UserId,
      id: appointmentId,
    });
    // check if there any appointment
    if (!appointment) throw new NotFoundException();
    if (appointment.status != appointmentStatusEnum.upcoming)
      throw new BadRequestException();
    // reschedule the appointment

    await this._appointmentRepo.update(
      {
        id: appointment.id,
      },
      {
        date: rescheduleDate,
      },
    );
  }
}
