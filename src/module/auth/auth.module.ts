import {
  Get,
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { authController } from './auth.controller.js';
import { AuthServices } from './auth.service.js';
import { UsersRepo } from '../../common/repository/user.repo.js';
import securityModule from '../../common/services/security/security.module.js';
import redisService from '../../common/services/redis/redis.service.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { RevokeTokenRepo } from '../../common/repository/revokeToken.repo.js';
import { tokenService } from '../../common/services/token/tokenService.js';
import { ConfigService } from '@nestjs/config';
import { Users } from '../../database/models/users.model.js';
import { revokeToken } from '../../database/models/revokeToken.model.js';
import { redisFactory } from '../../common/factories/redis.factory.js';
import { JwtService } from '@nestjs/jwt';
import { NotificationModule } from '../../common/modules/notification.module.js';

@Module({
  providers: [
    AuthServices,
    UsersRepo,
    redisService,
    tokenService,
    ConfigService,
    RevokeTokenRepo,
    JwtService,
    redisFactory(),
  ],
  controllers: [authController],
  imports: [
    TypeOrmModule.forFeature([Users, revokeToken]),
    securityModule,
    NotificationModule,
    ClientsModule.register([
      {
        name: 'NOTIFICATION_MODULE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://guest:guest@localhost:5672'],
          queue: "notification",
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  exports: [],
})
export class authModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // consumer
    //   .apply(preAuthenticate)
    //   .forRoutes({ method: RequestMethod.GET, path: 'sign-up/guest' }).apply();
  }
}
