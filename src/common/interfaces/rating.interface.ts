import { Doctor } from '../../database/models/doctor.model.js';
import { Users } from '../../database/models/users.model.js';

export interface IRating {
  id: string;
  user: Users;
  doctor: Doctor;
  rating: number;
  review: string;
  doctorId: string;
  userId?: string;
}
