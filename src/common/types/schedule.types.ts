import { clinicScheduleEnum } from '../enum/schedule.enum.js';

export type clinicSchedule =
  | clinicScheduleEnum.Friday
  | clinicScheduleEnum.Monday
  | clinicScheduleEnum.Saturday
  | clinicScheduleEnum.Sunday
  | clinicScheduleEnum.Thursday
  | clinicScheduleEnum.Tuesday
  | clinicScheduleEnum.Wednesday;
