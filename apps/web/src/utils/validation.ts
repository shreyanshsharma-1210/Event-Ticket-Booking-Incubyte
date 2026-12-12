import type { EventSearchFilters } from '../services/eventsService';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 12;

export interface PasswordChecks {
  minLength: boolean;
  maxLength: boolean;
  noSpaces: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasDigit: boolean;
  hasSpecial: boolean;
  isValid: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length > 0 && trimmed.length <= 255 && EMAIL_REGEX.test(trimmed);
}

export function getPasswordChecks(password: string): PasswordChecks {
  const minLength = password.length >= PASSWORD_MIN_LENGTH;
  const maxLength = password.length <= PASSWORD_MAX_LENGTH;
  const noSpaces = !/\s/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9\s]/.test(password);

  return {
    minLength,
    maxLength,
    noSpaces,
    hasUpper,
    hasLower,
    hasDigit,
    hasSpecial,
    isValid: minLength && maxLength && noSpaces && hasUpper && hasLower && hasDigit && hasSpecial,
  };
}

export function getPasswordPolicyError(password: string): string | null {
  if (!password) {
    return 'Password is required.';
  }
  const checks = getPasswordChecks(password);
  if (!checks.minLength || !checks.maxLength) {
    return `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`;
  }
  if (!checks.noSpaces) {
    return 'Password cannot contain whitespace.';
  }
  if (!checks.hasUpper) {
    return 'Password must include at least one uppercase letter (A-Z).';
  }
  if (!checks.hasLower) {
    return 'Password must include at least one lowercase letter (a-z).';
  }
  if (!checks.hasDigit) {
    return 'Password must include at least one number (0-9).';
  }
  if (!checks.hasSpecial) {
    return 'Password must include at least one special character.';
  }
  return null;
}

export interface SearchFilterValidation {
  minPriceError: string | null;
  maxPriceError: string | null;
  priceRangeError: string | null;
  dateError: string | null;
  firstError: string | null;
  isValid: boolean;
}

function parseOptionalPrice(raw?: string): {
  empty: boolean;
  value: number | null;
  valid: boolean;
} {
  if (raw === undefined || raw.trim() === '') {
    return { empty: true, value: null, valid: true };
  }
  const num = Number(raw.trim());
  if (!Number.isFinite(num)) {
    return { empty: false, value: null, valid: false };
  }
  return { empty: false, value: num, valid: true };
}

export function validateSearchFilterFields(filters: EventSearchFilters): SearchFilterValidation {
  const minParsed = parseOptionalPrice(filters.minPrice);
  const maxParsed = parseOptionalPrice(filters.maxPrice);

  let minPriceError: string | null = null;
  let maxPriceError: string | null = null;
  let priceRangeError: string | null = null;
  let dateError: string | null = null;

  if (!minParsed.valid) {
    minPriceError = 'Enter a valid minimum price.';
  } else if (minParsed.value !== null && minParsed.value < 0) {
    minPriceError = 'Minimum price cannot be negative.';
  }

  if (!maxParsed.valid) {
    maxPriceError = 'Enter a valid maximum price.';
  } else if (maxParsed.value !== null && maxParsed.value < 0) {
    maxPriceError = 'Maximum price cannot be negative.';
  }

  if (
    !minPriceError &&
    !maxPriceError &&
    minParsed.value !== null &&
    maxParsed.value !== null &&
    minParsed.value > maxParsed.value
  ) {
    priceRangeError = 'Minimum price cannot be greater than maximum price.';
  }

  if (filters.startDate && filters.endDate) {
    const startMs = Date.parse(filters.startDate);
    const endMs = Date.parse(filters.endDate);
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && startMs > endMs) {
      dateError = 'Start date cannot be after end date.';
    }
  }

  const firstError = minPriceError ?? maxPriceError ?? priceRangeError ?? dateError;
  return {
    minPriceError,
    maxPriceError,
    priceRangeError,
    dateError,
    firstError,
    isValid: firstError === null,
  };
}

export function validateSearchFilters(filters: EventSearchFilters): string | null {
  return validateSearchFilterFields(filters).firstError;
}
