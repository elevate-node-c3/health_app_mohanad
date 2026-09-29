import { Module } from '@nestjs/common';
import { BookingService } from './booking.service.js';
import { BookingController } from './booking.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from '../../database/models/doctor.model.js';
import { consultantsRepo } from '../../common/repository/consultants.repo.js';
import { DoctorRepo } from '../../common/repository/doctor.repo.js';
import { consultants } from '../../database/models/consultants.model.js';
import { ClinicRepo } from '../../common/repository/clinic.repo.js';
import { Clinic } from '../../database/models/clinic.model.js';
import { ScheduleRepo } from '../../common/repository/schedule.repo.js';
import { Schedule } from '../../database/models/schedule.model.js';

@Module({
  imports: [TypeOrmModule.forFeature([Doctor, consultants, Clinic, Schedule])],
  controllers: [BookingController],
  providers: [
    BookingService,
    consultantsRepo,
    DoctorRepo,
    ClinicRepo,
    ScheduleRepo,
  ],
})
export class BookingModule {}
