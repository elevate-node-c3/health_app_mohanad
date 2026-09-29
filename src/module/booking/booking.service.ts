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
    private readonly _: PaymentCardRepo,

    @Inject('NOTIFICATION_SERVICE') private readonly _notification: ClientProxy,
  ) {}

  async getDoctorById(id: string) {
    const doctor = await this._doctorRepo.findOne({ id });
    const consultants = await this._consultantRepo.find({
      where: { doctorId: doctor!.id },
    });
    const clinics = await this._clinicRepo.find({
      where: { id: In(consultants.map((con: consultants) => con.clinicId)) },
    });

    const schedules = await this._scheduleRepo.find({
      where: {
        consultantId: In(consultants.map((con: consultants) => con.id)),
      },
    });

    // pending appointments

    const pendingAppointments = await this._cacheServices.mget(
      schedules.map((schedule) => schedule.id),
    );

    // booked appointments
    const appointments = await this._appointmentRepo.find({
      where: {
        status: appointmentStatusEnum.upcoming,
        scheduleId: In(schedules),
        date: MoreThanOrEqual(new Date()),
      },
    });

    return {
      doctor,
      clinics,
      consultants,
      schedules,
      appointments,
      pendingAppointments,
    };
  }

  async booking(dto: bookingDTO) {
    const { clinicId, date, doctorId, user } = dto;

    // check data
    const [clinic, doctor] = await Promise.all([
      await this._clinicRepo.findOne({ id: clinicId }),
      await this._doctorRepo.findOne({ id: doctorId }),
    ]);
    if (!clinic) throw new NotFoundException();
    if (!doctor) throw new NotFoundException();
    // const consultant
    const consultant = await this._consultantRepo.findOne({
      clinicId: clinic.id,
      doctorId: doctor.id,
      active: true,
    });

    const schedule = await this._scheduleRepo.findOne({
      consultantId: consultant?.id,
      period:
        date.getHours() < 12
          ? schedulePeriodEnum.afternoon
          : date.getHours() < 18
            ? schedulePeriodEnum.afternoon
            : schedulePeriodEnum.night,
      hour: date,
    });

    if (!schedule)
      throw new NotFoundException('there is no appointment to book');

    // check if there is any appointment
    const appointment = await this._appointmentRepo.findOne({
      date,
      scheduleId: schedule?.id,
    });

    if (appointment)
      throw new BadRequestException('this appointment has been booked');

    // check cache

    const cachedAppointments = await this._cacheServices.getKey({
      key: this._cacheServices.cacheKey({
        filter: schedule?.id!,
        subject: cacheEnum.appointment,
      }),
    });

    if (cachedAppointments)
      throw new BadRequestException('this appointment has been booked');
    // fire an event

    this._notification.emit(notificationEnum.appointment, {
      date,
      doctorId,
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

      await this._transactionRepo.save({
        amount: doctor_fee,
        cardId,
        doctorId,
        status: 'succeed',
        userId: UserId,
        transactionId: paymentIntent.id,
        date: new Date(),
        appointmentID: appointment.id,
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
