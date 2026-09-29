import { Users } from '../../../database/models/users.model.js';

export class ratingDTO {
  doctorId: string;
  rate: number;
  review?: string;
  user: Users;
}
