import { userGenderType } from '../types/user.gender.types.js';
import { IFavorites } from './favorite.interface.js';
import { notifications } from './notification.interface.js';
import { ICardPayment } from './paymentCard.interface.js';
import { IRating } from './rating.interface.js';
import { IRevokeToken } from './revokenToken.interface.js';
import { ISearch } from './search.interface.js';
import { transaction } from './transactions.interface.js';

export interface IUser {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  gender: userGenderType;
  role?: string;
  active?: boolean;
  timestamp?: Date;
  credentials?: Date;
  fcm: string;

  paymentCard: ICardPayment[];
  favorites: IFavorites[];
  notifications: notifications[];
  transactions: transaction[];
  search: ISearch[];
  RevokeTokens: IRevokeToken[];
  ratings: IRating[];
}
