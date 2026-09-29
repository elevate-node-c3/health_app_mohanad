export function calculateRefundedAmount(
  amount: number,
  fees: number = 0,
): number {
  return Number(amount - fees);
}
