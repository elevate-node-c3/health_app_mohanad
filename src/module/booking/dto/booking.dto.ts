import { IUser } from '../../../common/interfaces/user.interface.js';

export class bookingDTO {
  doctorId: string;
  clinicId: string;
  date: Date;
  user: IUser;
}
