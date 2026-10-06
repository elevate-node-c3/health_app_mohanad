export function maskEmail(email: string) {
  return email.toLocaleLowerCase();
}
export function maskPhoneNumber(phone: string) {
  if (phone.startsWith('+2')) return phone.slice(2);
  else return phone;
}
