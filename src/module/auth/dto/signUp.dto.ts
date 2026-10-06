import { userGenderEnum } from '../../../common/enum/user.Role.enum.js';
import { IUser } from '../../../common/interfaces/user.interface.js';
import { MatchPassword } from '../../../common/pipes/validatePassword.pipe.js';
import type { userGenderType } from '../../../common/types/user.gender.types.js';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Validate,
  ValidateIf,
} from 'class-validator';
export class signUpDto {
  @IsNotEmpty()
  @IsString()
  firstName: string;
  @IsNotEmpty()
  @IsString()
  lastName: string;
  // @Matches('^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$')
  @IsNotEmpty()
  password: string;
  @Validate(MatchPassword)
  @IsNotEmpty()
  confirm_password: string;
  @IsEmail()
  @IsNotEmpty()
  email: string;
  @IsEnum(userGenderEnum)
  @ValidateIf((val) => Boolean(val))
  gender: userGenderType;
  @Matches('^01[0125][0-9]{8}$')
  @ValidateIf((val) => Boolean(val))
  phone: string;

  @IsOptional()
  @IsString()
  fcm?: string;
}
