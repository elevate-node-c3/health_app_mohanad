import { Injectable } from '@nestjs/common';
import redisService from '../../../common/services/redis/redis.service.js';
import { cacheEnum } from '../../../common/enum/cache.enum.js';
import { Doctor } from '../../../database/models/doctor.model.js';
import { appointmentsDTO } from './dto/appointments.dto.js';
import { notificationEnum } from '../../../common/enum/event.enum.js';
import { DoctorRepo } from '../../../common/repository/doctor.repo.js';
import { RatingRepo } from '../../../common/repository/rating.repo.js';
import { IDoctor } from '../../../common/interfaces/doctor.interface.js';

@Injectable()
export class CacheService {
  constructor(
    private readonly _cacheService: redisService,
    private readonly _doctorRepo: DoctorRepo,
    private readonly _ratingsRepo: RatingRepo,
  ) {}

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

  async updateDoctorRating(doctorId: string) {
    // update doctor catalog

    const ratings = await this._ratingsRepo.find({
      where: {
        doctorId,
      },
    });

    let sum = 0;
    ratings.map((rate) => (sum += rate.rating));

    const getDoctor = await this._doctorRepo.findOne({
      id: doctorId,
    });
    const avg_rating = sum / (getDoctor?.number_of_patients ?? 1);
    await this._doctorRepo.update(
      { id: doctorId },
      {
        avg_rating,
      },
    );

    let doctorCatalogue = await this._doctorRepo.find({
      take: 5,
      order: {
        avg_rating: 'DESC',
      },
    });

    if (doctorCatalogue[4].avg_rating < avg_rating)
      await this._cacheService.deleteKey({
        key: this._cacheService.cacheKey({
          filter: notificationEnum.catalogueSet,
          subject: '',
        }),
      });
  }
}
