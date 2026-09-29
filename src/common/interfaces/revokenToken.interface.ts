import { Users } from '../../database/models/users.model.js';

export interface IRevokeToken {
  user: Users;
  userId?: string;
  token: string;
  expiresIn: Date;
}
