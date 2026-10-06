import {
  IsEmail,
  IsNotEmpty,
  Length,
  Matches,
  Validate,
} from 'class-validator';
import { MatchPassword } from '../../../common/pipes/validatePassword.pipe.js';

export class resetPasswordDTO {
  @IsEmail()
  @IsNotEmpty()
  email!: string;
  @Length(5, 5)
  @IsNotEmpty()
  otp!: string;
  // @Matches('^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$')
  newPassword!: string;
  @Validate(MatchPassword)
  confirmNewPassword!: string;
}
