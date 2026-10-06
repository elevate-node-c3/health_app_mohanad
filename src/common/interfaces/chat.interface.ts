import { Users } from '../../database/models/users.model.js';

export interface IChat {
  id?: string;
  user: Users;
  userId: string;
  deletedAt?: Date | null;
}
