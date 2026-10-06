import { Module } from '@nestjs/common';
import { CacheService } from './cache.service.js';
import { CacheConsumer } from './cache.consumer.js';
import { RedisModule } from '../../../common/services/redis/redis.module.js';
import { DoctorRepo } from '../../../common/repository/doctor.repo.js';
import { RatingRepo } from '../../../common/repository/rating.repo.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from '../../../database/models/doctor.model.js';
import { Rating } from '../../../database/models/rating.model.js';

@Module({
  imports: [RedisModule, TypeOrmModule.forFeature([Doctor, Rating])],
  controllers: [CacheConsumer],
  providers: [CacheService, DoctorRepo, RatingRepo],
})
export class CacheModule {}
