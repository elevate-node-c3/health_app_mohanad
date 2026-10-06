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
import { Like, MoreThanOrEqual } from 'typeorm';
import { consultantsRepo } from '../../common/repository/consultants.repo.js';
import { ClinicRepo } from '../../common/repository/clinic.repo.js';
import { NotificationRepo } from '../../common/repository/notification.repo.js';
import { QuestionRepo } from '../../common/repository/question.repo.js';
import { sendAquestionDTO } from './DTO/sendAquestion.dto.js';
import { IUser } from '../../common/interfaces/user.interface.js';
import { ratingDTO } from './DTO/rating.dto.js';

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
    private readonly _notificationRepo: NotificationRepo,
    private readonly _questionRepo: QuestionRepo,
    private readonly _ratingRepo: RatingRepo,
  ) {}
  async getHome(user: Users) {
    const specialties = await this._specialtyRepo.find({ where: {} });
    let doctorCatalog: any = await this._redisService.getSet({
      filter: cacheEnum.catalogueSet,
      subject: '',
    });
    if (!doctorCatalog || !doctorCatalog.length) {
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
    let articles: any = await this._redisService.getSet({
      filter: cacheEnum.articles,
      subject: '',
    });
    if (!articles || !articles.length) {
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

    return {
      userName:
        user.role == userRole.user
          ? `${user.firstName} ${user.lastName}`
          : `guest`,
      specialties,
      doctorCatalog,
      articles,
    };
  }

  async reviewDoctor(dto: ratingDTO, user: IUser, doctorId: string) {
    const { rate, review } = dto;
    await this._ratingRepo.save({
      doctorId,
      rating: rate,
      review,
      userId: user.id,
    });

    this.notificationClient.emit(notificationEnum.rating, doctorId);
    return {
      message: 'review submitted',
    };
  }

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
    if (!checkDoctor && flag == 'like') {
      await this._favoriteDoctorRepo.save({ doctorId, userId: user.id });
      return { message: 'doctor added to favorites' };
    } else if (flag == 'dislike') {
      await this._favoriteDoctorRepo.update(
        { doctorId, userId: user.id },
        { deletedAt: new Date() },
      );
      return { message: 'doctor removed from favorites' };
    }
  }

  async search(
    user: Users,
    searchTerm: string,
    searchFilter: searchFilterDTO,
    sortFilter: {},
  ) {
    const normalizedSearchTerm = (searchTerm ?? '').trim();

    if (!normalizedSearchTerm) {
      return { doctors: [], specialties: [], suggestions: [] };
    }

    const {
      gender,
      title,
      city,
      government,
      place,
      Max_price_range,
      Min_price_range,
      rating,
      specialty,
      availability,
    } = searchFilter;

    const specialtiesAndDoctors = await this._specialtyRepo.find({
      where: {
        specialty_name: Like(`%${normalizedSearchTerm}%`),
      },
      relations: {
        doctors: true,
      },
    });

    const doctors = await this._doctorRepo.find({
      where: {
        name: Like(`%${normalizedSearchTerm}%`),
        gender,
        title,
        avg_rating: MoreThanOrEqual(Number(rating) || 0),
      },
    });

    return { specialtiesAndDoctors, doctors };
  }

  async getUserNotification(userId: string) {
    return await this._notificationRepo.find({
      where: {
        userId,
      },
      order: {
        timestamp: 'DESC',
      },
    });
  }

  async sendAquestion(dto: sendAquestionDTO) {
    const { age, concern, gender, medical_symptons, specialityId, userId } =
      dto;

    await this._questionRepo.save({
      age,
      concern,
      gender,
      medical_symptons,
      specialityId,
      userId,
    });

    return { message: 'question send successfully' };
  }

  async getClinicLocation(id: string) {
    return await this._clinicRepo.findOne(
      {
        id,
      },
      { location: true },
    );
  }
}
