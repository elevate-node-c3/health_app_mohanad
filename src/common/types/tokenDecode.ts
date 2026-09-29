import { IUser } from '../interfaces/user.interface.js';

export interface tokenDecode {
  userId: IUser['id'];
  token: string;
  role: string;
  iat: number;
  exp: number;
}
