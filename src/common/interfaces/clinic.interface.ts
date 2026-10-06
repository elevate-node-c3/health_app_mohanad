import { consultants } from '../../database/models/consultants.model.js';
import { clinicType } from '../types/clinic.type.js';

export interface IClinic {
  id: string;
  name: string;
  government: string;
  city: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  schedule: string[];
  consultation_fee: string;
  active: boolean;
  clinicType: clinicType;
  consultants: consultants[];
}
