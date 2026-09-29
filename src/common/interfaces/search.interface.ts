import { Users } from '../../database/models/users.model.js';

export interface ISearch {
  id: string;
  user: Users;
  userId?: string;
  timestamp: Date;
  query: string;
}
