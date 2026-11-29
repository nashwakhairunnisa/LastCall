import { CATEGORY_LIST } from './constants.js';
import { parseLocalDate, isValidDateString, getLocalToday } from './dateUtils.js';

/**
 * Validates an inventory item payload according to PRD constraints.
 *
 * @param {object} item
 * @param {string} item.name - Item name (required, 1-100 characters)
 * @param {string} item.category - Category (required, must be in CATEGORY_LIST)
 * @param {string} item.expiryDate - Expiry date (required, valid YYYY-MM-DD)
 * @param {string} [item.openedDate] - Opened date (optional, valid YYYY-MM-DD, <= today, <= expiryDate)
 * @param {string} [item.notes] - Notes/remarks (optional, max 250 characters)
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateItem(item = {}) {
  const errors = {};

  // 1. Name validation
  const trimmedName = typeof item.name === 'string' ? item.name.trim() : '';
  if (!trimmedName) {
    errors.name = 'Item name is required.';
  } else if (trimmedName.length > 100) {
    errors.name = 'Item name cannot exceed 100 characters.';
  }

  // 2. Category validation
  if (!item.category) {
    errors.category = 'Category is required.';
  } else if (!CATEGORY_LIST.includes(item.category)) {
    errors.category = `Invalid category. Must be one of: ${CATEGORY_LIST.join(', ')}.`;
  }

  // 3. Expiry date validation
  if (!item.expiryDate) {
    errors.expiryDate = 'Expiration date is required.';
  } else if (!isValidDateString(item.expiryDate)) {
    errors.expiryDate = 'Expiration date must be a valid date in YYYY-MM-DD format.';
  }

  // 4. Opened date validation (optional)
  if (item.openedDate && item.openedDate.trim() !== '') {
    if (!isValidDateString(item.openedDate)) {
      errors.openedDate = 'Opened date must be a valid date in YYYY-MM-DD format.';
    } else {
      const openedDateObj = parseLocalDate(item.openedDate);
      const today = getLocalToday();

      // Check if opened date is in the future
      if (openedDateObj.getTime() > today.getTime()) {
        errors.openedDate = 'Opened date cannot be in the future.';
      }

      // Check if opened date is later than expiration date
      if (isValidDateString(item.expiryDate)) {
        const expiryDateObj = parseLocalDate(item.expiryDate);
        if (openedDateObj.getTime() > expiryDateObj.getTime()) {
          errors.openedDate = 'Opened date cannot be later than the expiration date.';
        }
      }
    }
  }

  // 5. Notes validation (optional)
  if (item.notes && typeof item.notes === 'string' && item.notes.length > 250) {
    errors.notes = 'Notes cannot exceed 250 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
