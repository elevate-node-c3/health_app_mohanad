import { appointmentStatusEnum } from '../../../common/enum/appointmentStatus.enum.js';

export class getUserBookingFilterDTO {
  status: appointmentStatusEnum | 'ALL';
}
