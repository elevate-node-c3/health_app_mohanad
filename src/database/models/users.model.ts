import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { type userTypes } from '../../common/types/user.role.types.js';
import { userGenderEnum, userRole } from '../../common/enum/user.Role.enum.js';
import type { userGenderType } from '../../common/types/user.gender.types.js';
import { IUser } from '../../common/interfaces/user.interface.js';
import { ICardPayment } from '../../common/interfaces/paymentCard.interface.js';
import { IFavorites } from '../../common/interfaces/favorite.interface.js';
import { notifications } from '../../common/interfaces/notification.interface.js';
import { transaction } from '../../common/interfaces/transactions.interface.js';
import { ISearch } from '../../common/interfaces/search.interface.js';
import { IRevokeToken } from '../../common/interfaces/revokenToken.interface.js';
import { IRating } from '../../common/interfaces/rating.interface.js';
import { IPendingTransaction } from '../../common/interfaces/pendingTransactions.interface.js';
import type { PaymentCard } from './paymentCard.model.js';
import type { Favorites } from './favorites.model.js';
import type { Notifications } from './notifications.model.js';
import type { Transactions } from './transactions.model.js';
import type { revokeToken } from './revokeToken.model.js';
import type { Rating } from './rating.model.js';
import type { Search } from './search.model.js';
import type { Chat } from './chat.model.js';
import type { PendingTransaction } from './pendingTransactions.model.js';

@Entity()
export class Users implements IUser {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', nullable: true })
  firstName: string;

  @Column({ type: 'varchar', nullable: true })
  lastName: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  email: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  phone: string;

  @Column({ type: 'varchar', nullable: true })
  password: string;

  @Column({
    type: 'enum',
    enum: userRole,
    default: userRole.user,
    nullable: true,
  })
  role: userTypes;
  @Column({
    type: 'enum',
    enum: userGenderEnum,
    default: userGenderEnum.male,
    nullable: true,
  })
  gender: userGenderType;

  @Column({ type: 'boolean', default: true, nullable: true })
  active: boolean;

  @CreateDateColumn()
  timestamp: Date;

  @Column({ type: 'date', nullable: true })
  credentials: Date;

  @Column({ type: 'varchar', unique: true, nullable: true })
  fcm: string | null;

  @OneToMany('PaymentCard', (payment: PaymentCard) => payment.user)
  paymentCard: ICardPayment[];

  @OneToMany('Favorites', (favorite: Favorites) => favorite.user)
  favorites: IFavorites[];

  @OneToMany(
    'Notifications',
    (notification: Notifications) => notification.user,
  )
  notifications: notifications[];


  @OneToMany(
    'PendingTransaction',
    (pendingTransaction: PendingTransaction) => pendingTransaction.user,
  )
  pendingTransactions: IPendingTransaction[];

  @OneToMany('Search', (search: Search) => search.user)
  search: ISearch[];

  @OneToMany('revokeToken', (token: revokeToken) => token.user)
  RevokeTokens: IRevokeToken[];

  @OneToMany('Rating', (rating: Rating) => rating.user)
  ratings: IRating[];

  @OneToMany('Chat', (chat: Chat) => chat.user)
  chats: Chat[];
}
