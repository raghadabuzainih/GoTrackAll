/** 1234.5 -> "1,234.50" (no currency: debts don't store one) */
export function formatAmount(amount: number): string {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
