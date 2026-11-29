import { EXPIRY_STATUS, STATUS_THRESHOLDS } from './constants.js';

/**
 * Parses a "YYYY-MM-DD" string into a local Date object set to 00:00:00.000.
 * This completely avoids the UTC interpretation of standard new Date("YYYY-MM-DD"),
 * preventing 1-day timezone offsets across different geographic regions.
 *
 * @param {string} dateString - Format "YYYY-MM-DD"
 * @returns {Date|null} Local midnight Date object, or null if invalid
 */
export function parseLocalDate(dateString) {
  if (!dateString || typeof dateString !== 'string') return null;

  const parts = dateString.trim().split('-');
  if (parts.length !== 3) return null;

  const [year, month, day] = parts.map(Number);
  if (isNaN(year) || isNaN(month) || isNaN(day)) return null;

  // Month in JS Date constructor is 0-indexed (0 = January)
  const date = new Date(year, month - 1, day, 0, 0, 0, 0);

  // Validate that the date components match (e.g. catches invalid dates like Feb 31)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Returns a local Date object representing today at midnight (00:00:00.000).
 *
 * @returns {Date}
 */
export function getLocalToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/**
 * Returns today's date formatted as "YYYY-MM-DD" in local time.
 *
 * @returns {string}
 */
export function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculates the integer difference in days between the target date and today.
 * Uses Math.round() on millisecond differences to accurately handle
 * Daylight Saving Time (DST) shifts (where days are 23 or 25 hours).
 *
 * @param {string} expiryDateString - Format "YYYY-MM-DD"
 * @returns {number|null} Negative for expired, 0 for today, positive for future, or null if invalid
 */
export function getDaysRemaining(expiryDateString) {
  const targetDate = parseLocalDate(expiryDateString);
  if (!targetDate) return null;

  const today = getLocalToday();
  const diffMilliseconds = targetDate.getTime() - today.getTime();
  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  // Math.round safely handles 23-hour and 25-hour DST transitions
  return Math.round(diffMilliseconds / millisecondsPerDay);
}

/**
 * Determines the Expiration Status for a given expiry date string.
 * - EXPIRED: days < 0
 * - EXPIRING_SOON: 0 <= days <= EXPIRING_SOON_DAYS (7 days)
 * - SAFE: days > 7
 *
 * @param {string} expiryDateString - Format "YYYY-MM-DD"
 * @returns {string} One of EXPIRY_STATUS (EXPIRED, EXPIRING_SOON, SAFE)
 */
export function getExpiryStatus(expiryDateString) {
  const days = getDaysRemaining(expiryDateString);
  if (days === null) return EXPIRY_STATUS.SAFE;

  if (days < 0) {
    return EXPIRY_STATUS.EXPIRED;
  }
  if (days <= STATUS_THRESHOLDS.EXPIRING_SOON_DAYS) {
    return EXPIRY_STATUS.EXPIRING_SOON;
  }
  return EXPIRY_STATUS.SAFE;
}

/**
 * Returns a human-friendly relative time label for an expiry date.
 * Examples:
 * - "Expires today"
 * - "Expires tomorrow"
 * - "Expires in 3 days"
 * - "Expired yesterday"
 * - "Expired 4 days ago"
 *
 * @param {string} expiryDateString - Format "YYYY-MM-DD"
 * @returns {string}
 */
export function getRemainingDaysLabel(expiryDateString) {
  const days = getDaysRemaining(expiryDateString);
  if (days === null) return 'Invalid date';

  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  if (days > 1) return `Expires in ${days} days`;
  if (days === -1) return 'Expired yesterday';
  return `Expired ${Math.abs(days)} days ago`;
}

/**
 * Formats a "YYYY-MM-DD" date string into a localized, readable date.
 * Example: "2026-11-20" -> "Nov 20, 2026"
 *
 * @param {string} dateString - Format "YYYY-MM-DD"
 * @param {string} [locale='en-US']
 * @returns {string}
 */
export function formatDateDisplay(dateString, locale = 'en-US') {
  const date = parseLocalDate(dateString);
  if (!date) return dateString || '';

  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Checks whether a date string is in the past relative to today.
 *
 * @param {string} dateString - Format "YYYY-MM-DD"
 * @returns {boolean}
 */
export function isDateInPast(dateString) {
  const days = getDaysRemaining(dateString);
  return days !== null && days < 0;
}

/**
 * Checks whether a given string is a syntactically valid "YYYY-MM-DD" date.
 *
 * @param {string} dateString
 * @returns {boolean}
 */
export function isValidDateString(dateString) {
  return parseLocalDate(dateString) !== null;
}
