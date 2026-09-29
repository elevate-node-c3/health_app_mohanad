import 'express';
import { tokenDecode } from './tokenDecode.js';
import { IUser } from '../interfaces/user.interface.js';

declare global {
  namespace Express {
    interface Request {
      user: IUser;
      decoded: tokenDecode;
    }
  }
}
export {};
