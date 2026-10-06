import { Controller } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';
import { CacheService } from './cache.service.js';
import { Doctor } from '../../../database/models/doctor.model.js';
import { notificationEnum } from '../../../common/enum/event.enum.js';
import { appointmentsDTO } from './dto/appointments.dto.js';

@Controller('cache')
export class CacheConsumer {
  constructor(private readonly cacheService: CacheService) {}

  @EventPattern(notificationEnum.catalogueSet)
  async doctorCatalogue(doctorCatalog: Doctor[]) {
    return await this.cacheService.doctorCatalogues(doctorCatalog);
  }
  @EventPattern(notificationEnum.articles)
  async articlesList(articles: any[]) {
    return await this.cacheService.articles(articles);
  }
  @EventPattern(notificationEnum.appointment)
  async appointments(dto: appointmentsDTO) {
    return await this.cacheService.appointments(dto);
  }

  @EventPattern(notificationEnum.rating)
  async updateRating(dto: appointmentsDTO) {
    return await this.cacheService.updateDoctorRating(dto.DoctorId);
  }
}
