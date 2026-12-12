import { describe, expect, it } from 'vitest';
import {
  getPasswordChecks,
  getPasswordPolicyError,
  isValidEmail,
  validateSearchFilters,
} from '../../src/utils/validation';

describe('Validation utilities', () => {
  it('enforces the 8-12 character password policy', () => {
    expect(getPasswordChecks('Passw0rd!').isValid).toBe(true);
    expect(getPasswordPolicyError('Passw0rd!')).toBeNull();

    expect(getPasswordPolicyError('')).toMatch(/required/i);
    expect(getPasswordPolicyError('Ab1!xyz')).toMatch(/between 8 and 12/i);
    expect(getPasswordPolicyError('Abcdefgh123!@')).toMatch(/between 8 and 12/i);
    expect(getPasswordPolicyError('abcdef1!gh')).toMatch(/uppercase/i);
    expect(getPasswordPolicyError('ABCDEF1!GH')).toMatch(/lowercase/i);
    expect(getPasswordPolicyError('Abcdefgh!@')).toMatch(/number/i);
    expect(getPasswordPolicyError('Abcdef1234')).toMatch(/special character/i);
    expect(getPasswordPolicyError(' Abcdef1!')).toMatch(/whitespace/i);
  });

  it('validates email addresses with whitespace trimming', () => {
    expect(isValidEmail('  alice@eventpulse.test  ')).toBe(true);
    expect(isValidEmail('user.name+tag@sub.domain.co.in')).toBe(true);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('@example.com')).toBe(false);
    expect(isValidEmail('user@')).toBe(false);
    expect(isValidEmail('user@invalid')).toBe(false);
    expect(isValidEmail('user.example.com')).toBe(false);
  });

  it('validates search filter price and date ranges', () => {
    expect(validateSearchFilters({ minPrice: '100', maxPrice: '500' })).toBeNull();
    expect(validateSearchFilters({ minPrice: '100', maxPrice: '100' })).toBeNull();
    expect(validateSearchFilters({ minPrice: '300', maxPrice: '' })).toBeNull();
    expect(validateSearchFilters({ minPrice: '   ', maxPrice: '300' })).toBeNull();
    expect(validateSearchFilters({ minPrice: '', maxPrice: '' })).toBeNull();
    expect(validateSearchFilters({ minPrice: '600', maxPrice: '500' })).toBe(
      'Minimum price cannot be greater than maximum price.',
    );
    expect(validateSearchFilters({ minPrice: '-10' })).toBe('Minimum price cannot be negative.');
    expect(validateSearchFilters({ maxPrice: '-5' })).toBe('Maximum price cannot be negative.');
    expect(validateSearchFilters({ minPrice: 'abc' })).toBe('Enter a valid minimum price.');
    expect(
      validateSearchFilters({
        startDate: '2027-05-10T00:00:00Z',
        endDate: '2027-05-01T00:00:00Z',
      }),
    ).toBe('Start date cannot be after end date.');
  });
});
