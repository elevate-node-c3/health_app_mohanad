import { Clinic } from '../../database/models/clinic.model.js';
import { consultants } from '../../database/models/consultants.model.js';
import { userGenderEnum } from '../enum/user.Role.enum.js';
import { doctorSpecialtyType } from '../types/doctor.type.js';
import { IFavorites } from './favorite.interface.js';
import { IRating } from './rating.interface.js';
import { ISpecialties } from './specialties.interface.js';

export interface IDoctor {
  id?: string;
  photo: string;
  name: string;
  title: string;
  area: string;
  university: string;
  years_of_experience: number;
  number_of_patients: number;
  subSpecialties: string;
  default_clinic: Clinic;
  defaultClinicId: string | null;
  defaultConsultantId: string | null;
  avg_rating: number;
  verified: boolean;
  gender: userGenderEnum;
  consultants: consultants[];
  ratings: IRating[];
  favorites: IFavorites[];
  specialty: ISpecialties;
  specialtyId: string;
}
