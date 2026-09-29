import { Module } from '@nestjs/common';
import { CatalogueController } from './catalogue.controller.js';
import { CatalogueService } from './catalogue.service.js';
import { DoctorRepo } from '../../common/repository/doctor.repo.js';
import redisService from '../../common/services/redis/redis.service.js';
import { redisFactory } from '../../common/factories/redis.factory.js';
import { RatingRepo } from '../../common/repository/rating.repo.js';
import { ArticleRepo } from '../../common/repository/articles.repo.js';
import { NotificationModule } from '../../common/modules/notification.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from '../../database/models/doctor.model.js';
import { Articles } from '../../database/models/articles.model.js';
import { Rating } from '../../database/models/rating.model.js';
import { ConfigService } from '@nestjs/config';
import { Favorites } from '../../database/models/favorites.model.js';
import { FavoritesRepo } from '../../common/repository/favorites.repo.js';
import { Appointment } from '../../database/models/appointments.model.js';
import { AppointmentRepo } from '../../common/repository/appointment.repo.js';
import { Search } from '../../database/models/search.model.js';
import { Specialty } from '../../database/models/specialty.model.js';
import { SearchRepo } from '../../common/repository/search.repo.js';
import { SpecialtyRepo } from '../../common/repository/specialty.repo.js';
import { tokenService } from '../../common/services/token/tokenService.js';
import { JwtService } from '@nestjs/jwt';
import { UsersRepo } from '../../common/repository/user.repo.js';
import { Users } from '../../database/models/users.model.js';
import { consultants } from '../../database/models/consultants.model.js';
import { consultantsRepo } from '../../common/repository/consultants.repo.js';
import { ClinicRepo } from '../../common/repository/clinic.repo.js';
import { Clinic } from '../../database/models/clinic.model.js';

@Module({
  imports: [
    NotificationModule,
    TypeOrmModule.forFeature([
      Doctor,
      Articles,
      Rating,
      Favorites,
      Appointment,
      Search,
      Specialty,
      Users,
      consultants,
      Clinic,
    ]),
  ],
  controllers: [CatalogueController],
  providers: [
    CatalogueService,
    DoctorRepo,
    UsersRepo,
    redisService,
    tokenService,
    JwtService,
    ArticleRepo,
    redisService,
    redisFactory(),
    RatingRepo,
    ConfigService,
    FavoritesRepo,
    AppointmentRepo,
    SearchRepo,
    SpecialtyRepo,
    consultantsRepo,
    ClinicRepo,
  ],
})
export class CatalogueModule {}
