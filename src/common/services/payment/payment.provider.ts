import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class PaymentProvider {
  constructor(
    private readonly provider: Stripe,
    private readonly _config: ConfigService,
  ) {
    this.provider = new Stripe(this._config.get<string>('STRIPE_SECRET_KEY')!);
  }

  async paymentMethod({
    cvc,
    exp_month,
    exp_year,
    number,
  }: {
    cvc: string;
    exp_month: number;
    exp_year: number;
    number: string;
  }) {
    return await this.provider.paymentMethods.create({
      type: 'card',
      card: {
        cvc,
        exp_month,
        exp_year,
        number,
      },
    });
  }

  async createCustomer({
    email,
    fullName,
  }: {
    email: string;
    fullName: string;
  }) {
    return await this.provider.customers.create({
      email: email,
      name: fullName,
    });
  }
  async attachCustomer({
    paymentMethodId,
    customerId,
  }: {
    paymentMethodId: string;
    customerId: string;
  }) {
    await this.provider.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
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
  }) {
    return await this.provider.paymentIntents.create({
      customer: providerCustomerId,
      payment_method: providerPaymentMethodId,
      amount,
      currency: 'egp',
      confirm: true,
      off_session: true,
    });
  }

  async createRefund({
    amount,
    payment_intentId,
  }: {
    amount: number;
    payment_intentId: string;
  }) {
    return await this.provider.refunds.create({
      payment_intent: payment_intentId,
      amount,
    });
  }
}
