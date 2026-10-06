import { Users } from '../../database/models/users.model.js';

export interface ICardPayment {
  id?: string;
  userId: string;
  provider: 'stripe';
  providerCustomerId: string;
  providerPaymentMethodId: string;
  brand: string;
  last4: string;
  expMonth: string;
  expYear: string;
  cardholderName?: string;
  createdAt: Date;
  updatedAt: Date;

  user : Users
}
