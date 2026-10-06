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
import { cacheEnum } from '../enum/cache.enum.js';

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
    const authorization = req.headers.authorization;
    if (!authorization) throw new UnauthorizedException('missing token');

    const [bearer, token] = authorization.split(' ');
    if (!token) throw new UnauthorizedException('invalid token');

    let secret;
    switch (bearer) {
      case this._configService.get<string>('BERAR_USER_REFRESH_TOKEN'):
        secret = this._configService.get<string>('SECRET_USER_ACCESS_TOKEN');
        break;

      default:
        secret = this._configService.get<string>('SECRET_GUEST_ACCESS_TOKEN');
        break;
    }

    // check token is blocked or not
    const revoked = await this._revokeToken.findOne({ token });
    if (revoked) throw new UnauthorizedException('invalid token');

    const decoded = this._tokenService.verifyToken(token, secret!);

    const cachedRevocation = await this._redisService.getKey({
      key: this._redisService.cacheKey({
        filter: token,
        subject: cacheEnum.logout,
      }),
    });
    if (cachedRevocation) throw new UnauthorizedException('invalid token');

    const user = await this._userRepo.findOne({ id: decoded?.userId });
    if (!user) throw new UnauthorizedException('invalid user');

    if (
      user.credentials &&
      decoded.iat * 1000 <= user.credentials.getTime()
    ) {
      throw new UnauthorizedException('invalid token');
    }

    req.user = user;
    req.decoded = decoded;

    return true;
  }
}
