import { IsEmail, IsNotEmpty } from 'class-validator';

export class resendOTP {
  @IsEmail()
  @IsNotEmpty()
  email!: string;
}
