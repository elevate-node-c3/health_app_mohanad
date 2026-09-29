import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { authModule } from './module/auth/auth.module.js';
import { emailModule } from './module/notification/email/email.module.js';
import { Users } from './database/models/users.model.js';
import { Doctor } from './database/models/doctor.model.js';
import { revokeToken } from './database/models/revokeToken.model.js';
import { Clinic } from './database/models/clinic.model.js';
import { consultants } from './database/models/consultants.model.js';
import { Rating } from './database/models/rating.model.js';
import { Articles } from './database/models/articles.model.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { typeormFactory } from './common/factories/tyoeorm.factory.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  exports: [],
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env'],
      isGlobal: true,
    }),
    typeormFactory(),
    authModule,
    emailModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
