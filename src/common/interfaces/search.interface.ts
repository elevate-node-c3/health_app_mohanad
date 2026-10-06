import { Users } from '../../database/models/users.model.js';

export interface ISearch {
  id: string;
  user?: Users;
  userId?: string | null;
  timestamp: Date;
  query: string;
}
