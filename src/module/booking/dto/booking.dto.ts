import { IUser } from '../../../common/interfaces/user.interface.js';

export class bookingDTO {
  date: Date;
  user: IUser;
  scheduleId: string;
}
