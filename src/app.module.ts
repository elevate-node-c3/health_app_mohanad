import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { authModule } from './module/auth/auth.module.js';
import { emailModule } from './module/notification/email/email.module.js';
import { ConfigModule } from '@nestjs/config';
import { typeormFactory } from './common/factories/tyoeorm.factory.js';
import { CatalogueModule } from './module/catalogue/catalogue.module.js';
import { CacheModule } from './module/notification/cache/cache.module.js';
import { RedisModule } from './common/services/redis/redis.module.js';
import { AssistantModule } from './module/assistant/assistant.module.js';
import { BookingModule } from './module/booking/booking.module.js';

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
    CatalogueModule,
    CacheModule,
    RedisModule,
    BookingModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
