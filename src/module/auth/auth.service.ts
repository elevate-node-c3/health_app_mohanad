import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnApplicationBootstrap,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersRepo } from '../../common/repository/user.repo.js';
import { securityServices } from '../../common/services/security/security.service.js';
import { generateOTP } from '../../common/utils/generateOtp.js';
import { signUpDto } from './dto/signUp.dto.js';
import redisService from '../../common/services/redis/redis.service.js';
import { confirmOtpDto } from './dto/confirmOtp.js';
import { tokenService } from '../../common/services/token/tokenService.js';
import { signInDto } from './dto/signIn.dto.js';
import { Users } from '../../database/models/users.model.js';
import { userRole } from '../../common/enum/user.Role.enum.js';
import { ConfigService } from '@nestjs/config';
import { tokenDecode } from '../../common/types/tokenDecode.js';
import { maskEmail, maskPhoneNumber } from '../../common/utils/masking.js';
import { ClientProxy } from '@nestjs/microservices';
import { cacheEnum } from '../../common/enum/cache.enum.js';
import { notificationEnum } from '../../common/enum/event.enum.js';
import { resetPasswordDTO } from './dto/resetPassword.dto.js';
import { forgetPasswordDTO } from './dto/forgetPassword.dto.js';
import { resendOTP } from './dto/resentOtp.dto.js';
import { RevokeTokenRepo } from '../../common/repository/revokeToken.repo.js';
import { signUpGuestBody } from './dto/registerGuest.dto.js';
import { IUser } from '../../common/interfaces/user.interface.js';

@Injectable()
export class AuthServices {
  constructor(
    private readonly _userRepo: UsersRepo,
    private readonly _revokeToken: RevokeTokenRepo,
    private readonly _securityService: securityServices,
    private readonly _redisService: redisService,
    private readonly _token: tokenService,
    private readonly _config: ConfigService,
    @Inject('NOTIFICATION_SERVICE')
    private readonly _notificationClient: ClientProxy,
  ) {}

  async signUp(singUpDTO: signUpDto) {
    let { firstName, lastName, email, password, gender, phone, fcm } =
      singUpDTO;
    // check email exists
    await this.registerUser(
      {
        firstName,
        lastName,
        email,
        password,
        gender,
        phone,
      },
      async () => {
        await this._userRepo.save({
          firstName,
          lastName,
          email: maskEmail(email!),
          password: this._securityService.globalHash(password!),
          gender,
          active: true,
          fcm: fcm?.trim() || null,
          phone: phone,
          // ? this._securityService.Globalencrypt({ plainText: phone })
          // : undefined,
        });
      },
    );

    return { message: 'email has been sent to your email' };
  }

  async confirmOTP(confirmOtp: confirmOtpDto) {
    const { email, otp } = confirmOtp;
    const user = await this._userRepo.findOne({ email });
    if (!user) throw new NotFoundException();
    const cachedOtp = await this._redisService.getKey({
      key: this._redisService.cacheKey({
        filter: email,
        subject: cacheEnum.singUp,
      }),
    });

    if (!cachedOtp) throw new BadRequestException();

    if (!this._securityService.GlobalCompare(otp, cachedOtp))
      throw new UnauthorizedException();

    await this._userRepo.update({ id: user.id }, { active: true });

    const { accessSecret, refreshSecret } =
      this._token.getAccessAndRefreshSecrets(user.role as any, this._config);

    const AccessToken = this._token.generateToken(
      {
        userId: user.id!,
        userRole: user.role!,
      },
      1000 * 60 * 3,
      accessSecret!,
    );
    const RefreshToken = this._token.generateToken(
      {
        userId: user.id!,
        userRole: user.role!,
      },
      1000 * 60 * 60 * 8,
      refreshSecret!,
    );

    return { AccessToken, RefreshToken };
  }

  async signIn(signIn: signInDto) {
    let { email, password } = signIn;
    email = maskEmail(email);
    const user = await this._userRepo.findOne({ email });
    if (!user) throw new NotFoundException();

    // if (!this._securityService.GlobalCompare(password, user.password))
    //   throw new UnauthorizedException();
    const { accessSecret, refreshSecret } =
      this._token.getAccessAndRefreshSecrets(user.role as any, this._config);

    const AccessToken = this._token.generateToken(
      {
        userId: user.id!,
        userRole: user.role!,
      },
      3 * 60 * 1000,
      accessSecret!,
    );
    const RefreshToken = this._token.generateToken(
      {
        userId: user.id!,
        userRole: user.role!,
      },
      1000 * 60 * 60 * 8,
      refreshSecret!,
    );

    this._notificationClient.emit(notificationEnum.email, {
      to: user.email,
      subject: cacheEnum.signIn,
      data: 'sign-in alert',
    });

    return { AccessToken, RefreshToken };
  }

  async signUpWithGoogle() {}

  async forgetPassword(forgetPasswordDTO: forgetPasswordDTO) {
    const { email } = forgetPasswordDTO;
    const user = await this._userRepo.findOne({ email });
    if (!user) throw new NotFoundException();
    const otp = generateOTP();

    await this._redisService.setKey({
      key: this._redisService.cacheKey({
        filter: user.email,
        subject: cacheEnum.forgetPassword,
      }),
      value: this._securityService.globalHash(otp.toString()),
      ttl: 3 * 30,
    });

    this._notificationClient.emit(notificationEnum.email, {
      to: user.email,
      subject: cacheEnum.forgetPassword,
      data: otp,
    });

    return 'otp has been sent to your email';
  }

  async resetPassword(resetPasswordDto: resetPasswordDTO) {
    const { email, otp, newPassword } = resetPasswordDto;
    const user = await this._userRepo.findOne({ email });
    if (!user) throw new NotFoundException();
    const cachedOtp = await this._redisService.getKey({
      key: this._redisService.cacheKey({
        filter: email,
        subject: cacheEnum.forgetPassword,
      }),
    });

    if (!cachedOtp) throw new BadRequestException();

    if (this._securityService.GlobalCompare(newPassword, user.password))
      throw new BadRequestException();

    if (!this._securityService.GlobalCompare(otp, cachedOtp))
      throw new UnauthorizedException();

    await this._redisService.deleteKey({
      key: this._redisService.cacheKey({
        filter: email,
        subject: cacheEnum.forgetPassword,
      }),
    });

    await this._userRepo.update({ id: user.id }, { credentials: new Date() });

    const { accessSecret, refreshSecret } =
      this._token.getAccessAndRefreshSecrets(user.role as any, this._config);

    const AccessToken = this._token.generateToken(
      {
        userId: user.id!,
        userRole: user.role!,
      },
      1000 * 60 * 3,
      accessSecret!,
    );
    const RefreshToken = this._token.generateToken(
      {
        userId: user.id!,
        userRole: user.role!,
      },
      1000 * 60 * 60 * 8,
      refreshSecret!,
    );

    return { AccessToken, RefreshToken };
  }

  async resendOTP(resendOTPDto: resendOTP) {
    const { email } = resendOTPDto;
    const user = await this._userRepo.findOne({ email });
    if (!user) throw new NotFoundException();
    const otp = generateOTP();
    const emailData = {
      to: user.email,
      subject: cacheEnum.resendOTP,
      data: otp,
    };
    // await checkBlockingUser(emailData, this._redisService);
    if (
      await this._redisService.getKey({
        key: this._redisService.cacheKey({
          filter: email,
          subject: cacheEnum.forgetPassword,
        }),
      })
    )
      throw new ForbiddenException('wait 30s');

    await this._redisService.setKey({
      key: this._redisService.cacheKey({
        filter: user.email,
        subject: cacheEnum.forgetPassword,
      }),
      value: this._securityService.globalHash(otp.toString()),
      ttl: 3 * 60,
    });

    this._notificationClient.emit(notificationEnum.email, emailData);

    return 'otp has been sent to your email';
  }

  async signInAsGuest() {
    let guest = await this._userRepo.save({
      active: false,
      role: userRole.guest,
    });

    const AccessToken = this._token.generateToken(
      {
        userId: guest.id!,
        userRole: guest.role!,
      },
      1000 * 60 * 3,
      this._config.get<string>('SECRET_GUEST_ACCESS_TOKEN')!,
    );
    const RefreshToken = this._token.generateToken(
      {
        userId: guest.id!,
        userRole: guest.role!,
      },
      1000 * 60 * 3 * 8,
      this._config.get<string>('SECRET_GUEST_REFRESH_TOKEN')!,
    );

    return { AccessToken, RefreshToken };
  }

  async registerGuest(signUpGuestDto: signUpGuestBody, token: tokenDecode) {
    let { email, firstName, lastName, password, gender, phone } =
      signUpGuestDto;

    await this.registerUser(signUpGuestDto, async () => {
      await this._userRepo.update(
        { id: token.userId },
        {
          firstName,
          lastName,
          email,
          password,
          gender,
          phone,
        },
      );
    });

    return { message: 'email has been sent to your email' };
  }

  async refreshToken(authorization: string) {
    const [bearer, token] = authorization.split(' ');
    if (!token) throw new BadRequestException('invalid token');
    const revoked = await this._revokeToken.findOne({ token });

    if (revoked) throw new UnauthorizedException('invalid token');
    const { accessSecret, refreshSecret } =
      this._token.getAccessAndRefreshSecrets(bearer as any, this._config);

    const verify = this._token.verifyToken(token as any, refreshSecret!);
    const user = await this._userRepo.findOne({ id: verify.userId });

    if (user && user.credentials && new Date(verify.iat) < user.credentials)
      throw new UnauthorizedException('invalid token');
    await this._revokeToken.save({
      token: token,
      userId: verify.userId,
      expiresIn: new Date(verify.exp),
    });

    const AccessToken = this._token.generateToken(
      {
        userId: verify.userId!,
        userRole: verify.role,
      },
      1000 * 60 * 3,
      accessSecret!,
    );
    const RefreshToken = this._token.generateToken(
      {
        userId: verify.userId!,
        userRole: verify.role,
      },
      1000 * 60 * 60 * 8,
      refreshSecret!,
    );

    return { AccessToken, RefreshToken };
  }

  async signout(flag: string, token: tokenDecode, user: IUser) {
    const logoutFlag = flag || 'one';
    // if sign out all
    if (logoutFlag === 'all') {
      await this._userRepo.update({ id: user.id }, { credentials: new Date() });
    } else if (logoutFlag === 'one') {
      // JWT exp is Unix time in seconds; Redis EX also expects seconds.
      const ttl = Math.floor(token.exp - Date.now() / 1000);
      if (ttl <= 0) throw new UnauthorizedException('token has expired');

      await this._redisService.setKey({
        key: this._redisService.cacheKey({
          filter: token.token,
          subject: cacheEnum.logout,
        }),
        value: 'revoked',
        ttl,
      });
    } else {
      throw new BadRequestException('flag must be "one" or "all"');
    }
    return { message: 'logout succeed' };
  }

  private async registerUser(signUpDto: Partial<signUpDto>, fn: Function) {
    let { email, phone } = signUpDto;
    email = maskEmail(email!);
    phone ? (phone = maskPhoneNumber(phone)) : undefined;
    let emailExists = await this._userRepo.findOne([{ email }, { phone }]);
    const otp = generateOTP();
    const emailData = {
      to: email,
      subject: cacheEnum.singUp,
      data: otp,
    };

    await this._redisService.setKey({
      key: this._redisService.cacheKey({
        filter: email,
        subject: cacheEnum.singUp,
      }),
      value: this._securityService.globalHash(otp.toString()),
      ttl: 3 * 60,
    });

    if (emailExists) {
      if (emailExists.active)
        throw new BadRequestException('email or phone already exists');
      else {
        this._notificationClient.emit(notificationEnum.email, emailData);
        return { message: 'otp has been sent to your email' };
      }
    }

    await fn();
    this._notificationClient.emit(notificationEnum.email, emailData);
    return { message: 'otp has been sent to your email' };
  }
}
