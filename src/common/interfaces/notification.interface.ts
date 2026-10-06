import { Users } from '../../database/models/users.model.js';

export interface notifications {
  title: string;
  content: string;
  user : Users
  timestamp : Date

}
