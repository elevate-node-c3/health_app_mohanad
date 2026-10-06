import { Module } from '@nestjs/common';
import { CronJobService } from './cron-job.service.js';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  controllers: [],
  providers: [CronJobService],
  imports: [ScheduleModule.forRoot()],
})
export class CronJobModule {}
