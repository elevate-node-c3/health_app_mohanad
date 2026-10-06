import { Global, Module } from '@nestjs/common';
import { redisFactory } from '../../factories/redis.factory.js';
import redisService from './redis.service.js';

@Global()
@Module({
  providers: [redisService, redisFactory()],
  exports: [redisService],
})
export class RedisModule {}
