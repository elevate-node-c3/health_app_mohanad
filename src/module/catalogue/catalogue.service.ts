import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DoctorRepo } from '../../common/repository/doctor.repo.js';
import redisService from '../../common/services/redis/redis.service.js';
import { RatingRepo } from '../../common/repository/rating.repo.js';
import { cacheEnum } from '../../common/enum/cache.enum.js';
import { Users } from '../../database/models/users.model.js';
import { userRole } from '../../common/enum/user.Role.enum.js';
import { home } from '../../common/interfaces/home.interface.js';
import { ClientProxy } from '@nestjs/microservices';
import { notificationEnum } from '../../common/enum/event.enum.js';
import { ArticleRepo } from '../../common/repository/articles.repo.js';
import { FavoritesRepo } from '../../common/repository/favorites.repo.js';
import { AppointmentRepo } from '../../common/repository/appointment.repo.js';
import { SpecialtyRepo } from '../../common/repository/specialty.repo.js';
import { SearchRepo } from '../../common/repository/search.repo.js';
import { searchFilterDTO } from './DTO/searchFilter.dto.js';
import { And, In, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { consultantsRepo } from '../../common/repository/consultants.repo.js';
import { ClinicRepo } from '../../common/repository/clinic.repo.js';

@Injectable()
export class CatalogueService {
  constructor(
    private readonly _doctorRepo: DoctorRepo,
    private readonly _redisService: redisService,
    private readonly _appointmentRepo: AppointmentRepo,
    private readonly _favoriteDoctorRepo: FavoritesRepo,
    private readonly _articlesRepo: ArticleRepo,
    @Inject('NOTIFICATION_SERVICE')
    private readonly notificationClient: ClientProxy,
    private readonly _searchRepo: SearchRepo,
    private readonly _specialtyRepo: SpecialtyRepo,
    private readonly _consultantRepo: consultantsRepo,
    private readonly _clinicRepo: ClinicRepo,
  ) {}
  async getHome(user: Users) {
    let doctorCatalog: any = await this._redisService.getSet({
      filter: cacheEnum.catalogueSet,
      subject: '',
    });
    if (!doctorCatalog) {
      doctorCatalog = await this._doctorRepo.find({
        take: 5,
        order: {
          avg_rating: 'DESC',
        },
      });
      // publish event to the cache of the catalogue
      this.notificationClient.emit(
        notificationEnum.catalogueSet,
        doctorCatalog,
      );
    }

    let appointment = await this._appointmentRepo.find({
      where: { UserId: user.id },
    }); // this is urgent
    let favoriteDoctor = await this._favoriteDoctorRepo.find({
      where: { userId: user.id },
    }); // this is urgent
    let articles: any = await this._redisService.getSet({
      filter: cacheEnum.articles,
      subject: '',
    });
    if (!articles) {
      articles = await this._articlesRepo.find({
        take: 3,
        where: {
          published: true,
        },
        order: {
          publishDate: 'DESC',
        },
      });
      this.notificationClient.emit(notificationEnum.articles, articles);
    }

    if (user.role == userRole.guest) {
      return {
        user,
        doctorCatalog,
      };
    } else {
      let response;
      if (appointment)
        response = {
          user,
          doctorCatalog,
          upComingAppointment: appointment,
          articles,
        };
      else if (favoriteDoctor)
        response = {
          user,
          doctorCatalog,
          upComingAppointment: appointment,
          articles,
        };

      return response;
    }
  }

  async reviewDoctor() {}

  async getArticles() {
    return await this._articlesRepo.find({
      where: { published: true },
      order: { publishDate: 'DESC' },
    });
  }

  async getArticleById(id: string) {
    return await this._articlesRepo.find({
      where: { id },
    });
  }

  async favoriteADoctor(user: Users, doctorId: string, flag: string) {
    const doctor = await this._doctorRepo.findOne({ id: doctorId });
    if (!doctor) throw new NotFoundException('doctor not found');
    const checkDoctor = await this._favoriteDoctorRepo.findOne({
      userId: user.id,
      doctorId,
    });
    if (!checkDoctor && flag == 'like')
      await this._favoriteDoctorRepo.save({ doctorId, userId: user.id });
    else if (flag == 'dislike') {
      await this._favoriteDoctorRepo.update(
        { doctorId, userId: user.id },
        { deletedAt: new Date() },
      );
    }

    return { message: 'doctor added' };
  }

  async search(
    user: Users,
    searchTerm: string,
    searchFilter: searchFilterDTO,
    sortFilter: {},
  ) {
    const {
      city,
      gender,
      government,
      place,
      Max_price_range,
      Min_price_range,
      rating,
      specialty,
      title,
      availability,
    } = searchFilter;
    // CREATE EXTENSION IF NOT EXISTS pg_trgm;
    // CREATE INDEX doctor_name_trgm_idx ON doctor USING GIN (name gin_trgm_ops);
    let [doctors, specialties, suggestions] = await Promise.all([
      this._doctorRepo.searchTerms(searchTerm),
      this._specialtyRepo.searchTerms(searchTerm),
      this._searchRepo.find({ where: { userId: user.id } }),
      this._searchRepo.save({
        query: searchTerm,
        timestamp: Date.now(),
      }),
    ]);

    if (searchFilter) {
      if (doctors.entities.length === 0) return [];
      const doctorIds = doctors.entities.map((d) => d.id);

      const clinics = await this._clinicRepo.find({
        where: { active: true, city, government, clinicType: place },
      });

      if (clinics.length === 0) return [];

      const clinicsIds = clinics.map((c) => c.id);

      doctors.raw = await this._consultantRepo.GetRepo.find({
        where: { doctorId: In(doctorIds), clinicId: In(clinicsIds) },
      });
    }
    return { doctors: doctors.raw, specialties, suggestions };
  }

  // async searchFilter(query: searchFilterDTO) {
  //   const {
  //     city,
  //     gender,
  //     government,
  //     place,
  //     Max_price_range,
  //     Min_price_range,
  //     rating,
  //     specialty,
  //     title,
  //     availability,
  //   } = query;

  //   const doctors = await this._doctorRepo.find({
  //     where: {
  //       verified: true,
  //       gender,
  //       avg_rating: MoreThanOrEqual(rating),
  //       specialty,
  //       title,
  //     },
  //   } as any);

  //   if (doctors.length === 0) return [];
  //   const doctorIds = doctors.map((d) => d.id);

  //   const clinics = await this._clinicRepo.find({
  //     where: { active: true, city, government, clinicType: place },
  //   });

  //   if (clinics.length === 0) return [];

  //   const clinicsIds = clinics.map((c) => c.id);

  //   const consultants = await this._consultantRepo.GetRepo.find({
  //     where: { doctorId: In(doctorIds), clinicId: In(clinicsIds) },
  //   });

  //   return { consultants };
  // }
}
