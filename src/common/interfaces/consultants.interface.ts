import { Clinic } from '../../database/models/clinic.model.js';
import { Doctor } from '../../database/models/doctor.model.js';
import { ISchedule } from './schedule.interface.js';

export interface IConsultants {
  id: string;
  clinic: Clinic;
  clinicId: string;
  doctor: Doctor;
  doctorId: string;
  fee: number;
  active: boolean;
  schedules: ISchedule[];
}
