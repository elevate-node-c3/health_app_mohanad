import { IsEmail, IsNotEmpty, Length } from 'class-validator';

export class confirmOtpDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;
  @Length(5, 5)
  @IsNotEmpty()
  otp!: string;
}
