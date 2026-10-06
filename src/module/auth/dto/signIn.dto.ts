import { IsEmail, IsNotEmpty, Matches } from 'class-validator';

export class signInDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;
  // @Matches('^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$')
  password!: string;
}
