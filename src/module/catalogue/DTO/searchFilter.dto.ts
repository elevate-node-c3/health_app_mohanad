import { userGenderEnum } from '../../../common/enum/user.Role.enum.js';
import { clinicType } from '../../../common/types/clinic.type.js';

export class searchFilterDTO {
  gender: userGenderEnum;
  place: clinicType;
  title: string;
  government: string;
  city: string;
  specialty: string;
  Max_price_range: string;
  Min_price_range: string;
  rating: string;
  availability: string;
}
