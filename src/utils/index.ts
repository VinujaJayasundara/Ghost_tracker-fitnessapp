/**
 * Utility functions for date/time operations
 */

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export * from './gpsUtils';
export * from './performanceUtils';

export const DateUtils = {
  /**
   * Format date to readable string
   */
  format(date: Date | string, format: string = 'MMM DD, YYYY'): string {
    return dayjs(date).format(format);
  },

  /**
   * Format date to relative time (e.g., "2 hours ago")
   */
  fromNow(date: Date | string): string {
    return dayjs(date).fromNow();
  },

  /**
   * Get start of day
   */
  startOfDay(date: Date = new Date()): Date {
    return dayjs(date).startOf('day').toDate();
  },

  /**
   * Get end of day
   */
  endOfDay(date: Date = new Date()): Date {
    return dayjs(date).endOf('day').toDate();
  },

  /**
   * Check if date is today
   */
  isToday(date: Date): boolean {
    return dayjs(date).isSame(new Date(), 'day');
  },

  /**
   * Get day of week name
   */
  getDayName(date: Date): string {
    return dayjs(date).format('dddd');
  },

  /**
   * Add days to a date
   */
  addDays(date: Date, days: number): Date {
    return dayjs(date).add(days, 'day').toDate();
  },

  /**
   * Get difference between dates in days
   */
  diffInDays(date1: Date, date2: Date): number {
    return dayjs(date1).diff(date2, 'day');
  },
};

/**
 * Utility functions for number formatting
 */
export const NumberUtils = {
  /**
   * Round number to specified decimal places
   */
  round(value: number, decimals: number = 2): number {
    return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  },

  /**
   * Format number as currency
   */
  formatCurrency(value: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(value);
  },

  /**
   * Format number with commas
   */
  formatNumber(value: number): string {
    return value.toLocaleString('en-US');
  },

  /**
   * Format bytes to readable size
   */
  formatBytes(bytes: number, decimals: number = 2): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * Math.pow(10, dm)) / Math.pow(10, dm) + ' ' + sizes[i];
  },
};

/**
 * Utility functions for validation
 */
export const ValidationUtils = {
  /**
   * Validate email format
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate password strength
   */
  isStrongPassword(password: string): boolean {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*]/.test(password);

    return (
      password.length >= minLength &&
      hasUpperCase &&
      hasLowerCase &&
      hasNumbers &&
      hasSpecialChar
    );
  },

  /**
   * Validate phone number
   */
  isValidPhoneNumber(phone: string): boolean {
    const phoneRegex = /^\+?[\d\s\-()]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  },

  /**
   * Validate URL
   */
  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },
};

/**
 * Utility functions for string operations
 */
export const StringUtils = {
  /**
   * Capitalize first letter
   */
  capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  /**
   * Convert to title case
   */
  toTitleCase(str: string): string {
    return str
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  },

  /**
   * Truncate string
   */
  truncate(str: string, length: number, suffix: string = '...'): string {
    if (str.length <= length) return str;
    return str.substring(0, length - suffix.length) + suffix;
  },

  /**
   * Remove special characters
   */
  removeSpecialChars(str: string): string {
    return str.replace(/[^a-zA-Z0-9 ]/g, '');
  },

  /**
   * Convert string to slug
   */
  toSlug(str: string): string {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },
};

/**
 * Export GPS utilities
 */
export * from './gpsUtils';
