import { describe, expect, it } from 'vitest';
import { calculateTotalCents, formatCents, formatPrice, toCents } from '../../src/utils/money';

describe('INR Currency Formatter (money.ts)', () => {
  it('formats standard Indian event prices using ₹ and en-IN grouping', () => {
    expect(formatPrice(350)).toBe('₹350.00');
    expect(formatPrice(599)).toBe('₹599.00');
    expect(formatPrice(1499)).toBe('₹1,499.00');
    expect(formatPrice(2499)).toBe('₹2,499.00');
    expect(formatPrice(12500)).toBe('₹12,500.00');
  });

  it('handles zero, decimal, and large lakh-scale values accurately', () => {
    expect(formatPrice(0)).toBe('₹0.00');
    expect(formatPrice('0.00')).toBe('₹0.00');
    expect(formatPrice(19.99)).toBe('₹19.99');
    expect(formatPrice('49.95')).toBe('₹49.95');
    expect(formatPrice(125000)).toBe('₹1,25,000.00');
  });

  it('computes exact integer-paise totals for multiple tickets without floating-point drift', () => {
    expect(toCents('19.99')).toBe(1999);
    const threeTickets = calculateTotalCents(19.99, 3);
    expect(threeTickets).toBe(5997);
    expect(formatCents(threeTickets)).toBe('₹59.97');

    const fourVip = calculateTotalCents(1499, 4);
    expect(formatCents(fourVip)).toBe('₹5,996.00');
  });
});
