export function getAppointmentsDateTimeRange(date: Date) {
  return {
    startDate: date.setHours(0, 0, 0, 0),
    endDate: date.setHours(23, 59, 59, 999),
  };
}
