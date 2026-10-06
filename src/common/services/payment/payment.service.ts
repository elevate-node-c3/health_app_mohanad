import { Injectable } from '@nestjs/common';
import { PaymentProvider } from './payment.provider.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PaymentService {
  constructor(
    private readonly paymentProvider: PaymentProvider,
    private readonly _config: ConfigService,
  ) {}

  async createPaymentMethod({
    cvc,
    exp_month,
    exp_year,
    number,
  }: {
    cvc: string;
    exp_month: number;
    exp_year: number;
    number: string;
  }): Promise<Awaited<ReturnType<PaymentProvider['paymentMethod']>>> {
    return await this.paymentProvider.paymentMethod({
      cvc,
      exp_month,
      exp_year,
      number,
    });
  }

  async createCustomer({
    email,
    fullName,
  }: {
    email: string;
    fullName: string;
  }): Promise<Awaited<ReturnType<PaymentProvider['createCustomer']>>> {
    return await this.paymentProvider.createCustomer({
      email,
      fullName,
    });
  }

  async attachCustomer({
    paymentMethodId,
    customerId,
  }: {
    paymentMethodId: string;
    customerId: string;
  }) {
    return await this.paymentProvider.attachCustomer({
      customerId,
      paymentMethodId,
    });
  }

  async createPaymentIntent({
    providerCustomerId,
    providerPaymentMethodId,
    amount,
  }: {
    providerCustomerId: string;
    providerPaymentMethodId: string;
    amount: number;
  }): Promise<Awaited<ReturnType<PaymentProvider['createPaymentIntent']>>> {
    return await this.paymentProvider.createPaymentIntent({
      amount,
      providerCustomerId,
      providerPaymentMethodId,
    });
  }

  async createRefund({
    amount,
    payment_intentId,
  }: {
    amount: number;
    payment_intentId: string;
  }): Promise<Awaited<ReturnType<PaymentProvider['createRefund']>>> {
    return await this.paymentProvider.createRefund({
      amount,
      payment_intentId,
    });
  }
}
