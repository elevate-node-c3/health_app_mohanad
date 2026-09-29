import { Injectable } from '@nestjs/common';
import redisService from '../../../common/services/redis/redis.service.js';
import { cacheEnum } from '../../../common/enum/cache.enum.js';
import { Doctor } from '../../../database/models/doctor.model.js';
import { appointmentsDTO } from './dto/appointments.dto.js';

@Injectable()
export class CacheService {
  constructor(private readonly _cacheService: redisService) {}

  async doctorCatalogues(doctorCatalogue: Doctor[]) {
    return await this._cacheService.addSet(
      {
        filter: cacheEnum.catalogueSet,
        subject: 'cache',
      },
      doctorCatalogue.map((doc) => JSON.stringify(doc)),
    );
  }

  async articles(articles: any[]) {
    return await this._cacheService.addSet(
      {
        filter: cacheEnum.catalogueSet,
        subject: 'cache',
      },
      articles.map((art) => JSON.stringify(art)),
    );
  }

  async appointments(dto: appointmentsDTO) {
    return await this._cacheService.setKey({
      key: this._cacheService.cacheKey({
        filter: dto.scheduleId,
        subject: cacheEnum.appointment,
      }),
      value: JSON.stringify(dto),
      ttl: 15 * 60,
    });
  }
}
