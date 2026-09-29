import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { AuthServices } from './auth.service.js';
import { signUpDto } from './dto/signUp.dto.js';
import { confirmOtpDto } from './dto/confirmOtp.js';
import { forgetPasswordDTO } from './dto/forgetPassword.dto.js';
import { resetPasswordDTO } from './dto/resetPassword.dto.js';
import { resendOTP } from './dto/resentOtp.dto.js';
import { signUpGuestBody } from './dto/registerGuest.dto.js';
import type { Request } from 'express';
import { authenticationGuard } from '../../common/guards/authentication.js';
import { signInDto } from './dto/signIn.dto.js';

@Controller('/auth')
export class authController {
  constructor(private readonly _authService: AuthServices) {}
  @Post()
  async signUp(@Body(new ValidationPipe()) signUpDto: signUpDto) {
    return await this._authService.signUp(signUpDto);
  }
  @Get()
  async signIn(@Body(new ValidationPipe()) data: signInDto) {
    return await this._authService.signIn(data);
  }

  @Get('/forget-password')
  async forgetPassword(@Body(new ValidationPipe()) email: forgetPasswordDTO) {
    return await this._authService.forgetPassword(email);
  }
  @Put('/reset-password')
  async resetPassword(
    @Body('email', new ValidationPipe()) data: resetPasswordDTO,
  ) {
    return await this._authService.resetPassword(data);
  }
  @Get('/resend-otp')
  async resendOTP(@Body(new ValidationPipe()) data: resendOTP) {
    return await this._authService.resendOTP(data);
  }
  @Get('confirm-otp')
  async confirmOTP(@Body(new ValidationPipe()) data: confirmOtpDto) {
    return await this._authService.confirmOTP(data);
  }
  @Get('guest')
  async guestAccess() {
    return await this._authService.signInAsGuest();
  }

  @UseGuards(authenticationGuard)
  @Get('sign-up/guest')
  async sigUpGuest(
    @Body(new ValidationPipe()) data: signUpGuestBody,
    @Req() req: Request,
  ) {
    return await this._authService.registerGuest(data, req.decoded);
  }

  @Get('/Refresh')
  async refreshToken(@Req() req: Request) {
    const authorization = req.headers['authorization'];
    return await this._authService.refreshToken(authorization!);
  }

  @UseGuards(authenticationGuard)
  @Get('logout')
  async logout(@Req() req: Request) {
    const flag = req.query.flag as string;
    const token = req.decoded;
    const user = req.user;
    return await this._authService.signout(flag, token, user);
  }
}
