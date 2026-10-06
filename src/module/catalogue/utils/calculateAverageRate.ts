import { IRating } from '../../../common/interfaces/rating.interface.js';

export function calculateAverageRate(rates: IRating[]): number {
  let sum = 0;
  for (let rate of rates) {
    sum += rate.rating;
  }

  return sum / rates.length;
}
