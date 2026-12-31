export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function buildCompensationDisplay(
  type: 'Monetary' | 'Barter' | 'Hybrid' | 'Voluntary',
  amount?: number | null,
  exchange?: string | null
): string {
  if (type === 'Monetary') {
    return amount && amount > 0 ? formatBDT(amount) : 'Paid (TBD)';
  }
  if (type === 'Barter') {
    return exchange?.trim() || 'Product or service exchange';
  }
  if (type === 'Hybrid') {
    const cash = amount && amount > 0 ? formatBDT(amount) : '';
    const extra = exchange?.trim() || '';
    if (cash && extra) return `${cash} + ${extra}`;
    return cash || extra || 'Hybrid compensation';
  }
  return 'Voluntary (unpaid)';
}

