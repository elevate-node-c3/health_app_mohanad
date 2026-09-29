export class CreatePaymentDto {
  number: string;
  exp_month: number;
  exp_year: number;
  cvc: string;
  cardholderName: string;
}
