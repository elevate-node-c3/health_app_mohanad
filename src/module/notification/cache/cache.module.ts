import { Module } from '@nestjs/common';
import { CacheService } from './cache.service.js';
import { UsersRepo } from '../../../common/repository/user.repo.js';
import { CacheConsumer } from './cache.consumer.js';

@Module({
  controllers: [CacheConsumer, UsersRepo],
  providers: [CacheService],
})
export class CacheModule {}
