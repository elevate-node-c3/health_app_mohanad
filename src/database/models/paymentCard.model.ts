import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ICardPayment } from '../../common/interfaces/paymentCard.interface.js';
import type { Users } from './users.model.js';

@Entity()
export class PaymentCard implements ICardPayment {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column('varchar')
  brand: string;
  @Column('varchar', { nullable: true })
  cardholderName?: string | undefined;
  @Column('date')
  createdAt: Date;
  @Column('varchar')
  expMonth: string;
  @Column('varchar')
  expYear: string;
  @Column('varchar')
  last4: string;
  @Column('varchar')
  provider: 'stripe';
  @Column('varchar')
  providerCustomerId: string;
  @Column('varchar')
  providerPaymentMethodId: string;
  @Column('date')
  updatedAt: Date;
  @Column('uuid')
  userId: string;

  @ManyToOne('Users', (user: Users) => user.paymentCard)
  @JoinColumn({ name: 'userId' })
  user: Users;
}
