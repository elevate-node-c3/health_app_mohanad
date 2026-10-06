import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PaymentCardRepo } from '../../common/repository/paymentCard.repo.js';
import { UsersRepo } from '../../common/repository/user.repo.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { IUser } from '../../common/interfaces/user.interface.js';
import { PaymentService as payment } from '../../common/services/payment/payment.service.js';
import { cancelBookingDTO } from './dto/cancelBooking.dto.js';
import { checkAppointmentDate } from './utils/checAppointmentDate.js';
import { calculateRefundedAmount } from './utils/calculateRefundedAmount.js';
import { appointmentStatusEnum } from '../../common/enum/appointmentStatus.enum.js';
import { PendingTransactionRepo } from '../../common/repository/pendingTransaction.repo.js';
import { AppointmentRepo } from '../../common/repository/appointment.repo.js';

@Injectable()
export class PaymentService {
  constructor(
    private readonly _paymentCardRepo: PaymentCardRepo,
    private readonly _paymentService: payment,
    private readonly _pendingTransactionRepo: PendingTransactionRepo,
    private readonly _appointmentRepo: AppointmentRepo,
    private readonly _userRepo: UsersRepo,
  ) {}

  async create(createPaymentDto: CreatePaymentDto, user: IUser) {
    const { cvc, exp_month, exp_year, number, cardholderName } =
      createPaymentDto;
    const method = await this._paymentService.createPaymentMethod({
      cvc,
      exp_month,
      exp_year,
      number,
    });

    const customer = await this._paymentService.createCustomer({
      email: user.email,
      fullName: user.firstName + user.lastName,
    });
    const attach = await this._paymentService.attachCustomer({
      customerId: customer.id,
      paymentMethodId: method.id,
    });

    const result = {
      providerCustomerId: customer.id,
      providerPaymentMethodId: method.id,
      brand: method.card!.brand,
      last4: method.card!.last4,
    };

    const paymentMethod = await this._paymentCardRepo.save({
      ...result,
      userId: user.id,
      cardholderName,
      expMonth: String(exp_month),
      expYear: String(exp_year),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return paymentMethod;
  }

  async findAll(user: IUser) {
    return await this._paymentCardRepo.find({ where: { userId: user.id } });
  }

  async findOne(id: string) {
    const paymentMethod = await this._paymentCardRepo.findOne({ id });
    if (!paymentMethod) {
      throw new NotFoundException(`Payment method with id ${id} was not found`);
    }

    return paymentMethod;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto) {
    const paymentMethod = await this._paymentCardRepo.findOne({ id });
    if (!paymentMethod) {
      throw new NotFoundException(`Payment method with id ${id} was not found`);
    }

    await this._paymentCardRepo.update({ id }, {
      ...updatePaymentDto,
      updatedAt: new Date(),
    } as any);

    return this.findOne(id);
  }

  async remove(id: string) {
    const paymentMethod = await this._paymentCardRepo.findOne({ id });
    if (!paymentMethod) {
      throw new NotFoundException(`Payment method with id ${id} was not found`);
    }

    await this._paymentCardRepo.delete({ id });

    return { id, message: 'payment method removed successfully' };
  }

  async refund(dto: cancelBookingDTO, user: IUser) {
    const { appointmentId, doctorId } = dto;
    // get appointment
    const appointment = await this._appointmentRepo.findOne({
      id: appointmentId,
    });
    if (!appointment) throw new NotFoundException();
    const transaction = await this._pendingTransactionRepo.findOne({
      userId: user.id,
      doctorId,
      appointmentID: appointmentId,
    });

    if (!transaction) throw new NotFoundException();
    if (!transaction.paymentIntentId)
      throw new NotFoundException('payment intent not found');
    // check appointment rules

    let refunded;
    if (!checkAppointmentDate(appointment.date)) {
      const refundedAmount = calculateRefundedAmount(
        Number(transaction.amount),
        (Number(transaction.amount) * 30) / 100,
      );
      // refund money - cancel fees
      refunded = await this._paymentService.createRefund({
        amount: refundedAmount,
        payment_intentId: transaction.paymentIntentId,
      });
      // cancel the appointment on the database
    } else {
      // refund all the money
      refunded = await this._paymentService.createRefund({
        amount: Number(transaction.amount),
        payment_intentId: transaction.paymentIntentId,
      });
      // cancel the appointment on the database
    }

    if (refunded.status != 'succeeded') {
      throw new InternalServerErrorException();
    }
    await this._pendingTransactionRepo.update(
      {
        id: transaction.id,
      },
      { status: 'canceled' },
    );

    await this._appointmentRepo.update(
      {
        id: appointmentId,
      },
      {
        status: appointmentStatusEnum.canceled,
      },
    );

    return { message: 'money refunded successfully' };
  }
}
