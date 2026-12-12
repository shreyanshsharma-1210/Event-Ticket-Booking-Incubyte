/**
 * Converts a price number or decimal string into exact integer cents.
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
  const whole = Math.floor(cents / 100);
  const frac = String(cents % 100).padStart(2, '0');
  return `$${whole}.${frac}`;
}

export function formatPrice(amount: number | string): string {
  return formatCents(toCents(amount));
}
