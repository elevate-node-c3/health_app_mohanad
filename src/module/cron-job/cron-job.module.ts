import { Module } from '@nestjs/common';
import { CronJobService } from './cron-job.service.js';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationModule } from '../../common/modules/notification.module.js';

@Module({
  controllers: [],
  providers: [CronJobService],
  imports: [ScheduleModule.forRoot(), NotificationModule],
})
export class CronJobModule {}
