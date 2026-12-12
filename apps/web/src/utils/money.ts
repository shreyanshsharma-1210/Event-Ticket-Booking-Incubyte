const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Converts a price number or decimal string into exact integer paise/cents.
 */
export function toCents(amount: number | string): number {
  const normalized = String(amount).trim();
  const match = /^(\d+)(?:\.(\d{1,2})\d*)?$/.exec(normalized);
  if (!match) {
    return Math.round(Number(amount) * 100) || 0;
  }
  const whole = Number(match[1]);
  const frac = (match[2] ?? '').padEnd(2, '0');
  return whole * 100 + Number(frac);
}

export function calculateTotalCents(unitPrice: number | string, quantity: number): number {
  return toCents(unitPrice) * quantity;
}

export function formatCents(cents: number): string {
  return INR_FORMATTER.format(cents / 100);
}

export function formatPrice(amount: number | string): string {
  return formatCents(toCents(amount));
}
