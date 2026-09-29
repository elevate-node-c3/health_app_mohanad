import { Doctor } from '../../database/models/doctor.model.js';
import { Users } from '../../database/models/users.model.js';

export interface IFavorites {
  id: string;
  user: Users;
  doctor: Doctor;
  deletedAt: Date;
  userId?: string;
  doctorId?: string;
}
