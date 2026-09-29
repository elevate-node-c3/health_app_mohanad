export function checkAppointmentDate(appointmentDate: Date): boolean {
  const now = new Date();

  if (now.getTime() === appointmentDate.getTime()) return false;

  const previousDate = new Date(appointmentDate);
  previousDate.setDate(previousDate.getDate() - 1);

  if (appointmentDate.getTime() === previousDate.getTime()) return false;

  return true;
}
