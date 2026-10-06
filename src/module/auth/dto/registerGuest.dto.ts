import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
  Validate,
  ValidateIf,
} from 'class-validator';
import { userGenderType } from '../../../common/types/user.gender.types.js';
import { signUpDto } from './signUp.dto.js';
import { MatchPassword } from '../../../common/pipes/validatePassword.pipe.js';
import { userGenderEnum } from '../../../common/enum/user.Role.enum.js';
import { tokenDecode } from '../../../common/types/tokenDecode.js';

export class signUpGuestBody extends signUpDto {}
