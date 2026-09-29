import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import redisService from '../services/redis/redis.service.js';
import { tokenService } from '../services/token/tokenService.js';
import { userRole } from '../enum/user.Role.enum.js';
import { ConfigService } from '@nestjs/config';
import { UsersRepo } from '../repository/user.repo.js';
import { RevokeTokenRepo } from '../repository/revokeToken.repo.js';

@Injectable()
export class authenticationGuard implements CanActivate {
  constructor(
    private readonly _redisService: redisService,
    private readonly _tokenService: tokenService,
    private readonly _configService: ConfigService,
    private readonly _revokeToken: RevokeTokenRepo,
    private readonly _userRepo: UsersRepo,
  ) {}
  async canActivate(context: ExecutionContext): Promise<any> {
    const req: Request = context.switchToHttp().getRequest();
    const [bearer, token] = req.headers['authorization']?.split(' ')!;
    let secret;
    switch (bearer) {
      case this._configService.get<string>('BERAR_USER_REFRESH_TOKEN'):
        secret = this._configService.get<string>('SECRET_USER_ACCESS_TOKEN');

      default:
        secret = this._configService.get<string>('SECRET_GUEST_ACCESS_TOKEN');
        break;
    }

    // check token is blocked or not
    const revoked = await this._revokeToken.findOne({ token });
    if (revoked) throw new UnauthorizedException('invalid token');

    const decoded = this._tokenService.verifyToken(token, secret!);

    try {
      const user = await this._userRepo.findOne({ id: decoded?.userId });

      if (user?.credentials && new Date(decoded.iat) < user?.credentials)
        throw new UnauthorizedException('invalid token');

      req.user = user!;
      req.decoded = decoded;

      return true;
    } catch (error) {}

    // check user credentials
  }
}
