import { cacheEnum } from './cache.enum.js';

export enum notificationEnum {
  email = 'notification.email',
  catalogueSet = cacheEnum.catalogueSet,
  articles = cacheEnum.articles,
  appointment = 'appointments',
  reschedule_cron = 'reschedule',
  push_cron = 'push',
  favorite = "favorite",
  rating = "rating"
}
