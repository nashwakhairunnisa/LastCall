import { SORT_OPTIONS } from './constants.js';
import { getExpiryStatus, parseLocalDate } from './dateUtils.js';

/**
 * Filters an array of items by search keyword, category, and expiry status.
 *
 * @param {Array<object>} items
 * @param {object} filters
 * @param {string} [filters.searchQuery='']
 * @param {string} [filters.selectedCategory='ALL']
 * @param {string} [filters.selectedStatus='ALL']
 * @returns {Array<object>}
 */
export function filterItems(items = [], {
  searchQuery = '',
  selectedCategory = 'ALL',
  selectedStatus = 'ALL'
} = {}) {
  const normalizedQuery = (searchQuery || '').trim().toLowerCase();

  return items.filter((item) => {
    // 1. Text Search Filter (name or notes)
    if (normalizedQuery) {
      const nameMatch = (item.name || '').toLowerCase().includes(normalizedQuery);
      const notesMatch = (item.notes || '').toLowerCase().includes(normalizedQuery);
      if (!nameMatch && !notesMatch) {
        return false;
      }
    }

    // 2. Category Filter
    if (selectedCategory && selectedCategory !== 'ALL') {
      if (item.category !== selectedCategory) {
        return false;
      }
    }

    // 3. Expiry Status Filter
    if (selectedStatus && selectedStatus !== 'ALL') {
      const itemStatus = getExpiryStatus(item.expiryDate);
      if (itemStatus !== selectedStatus) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sorts an array of items according to the chosen sort strategy.
 * Returns a new sorted array without mutating the original.
 *
 * @param {Array<object>} items
 * @param {string} sortBy - One of SORT_OPTIONS
 * @returns {Array<object>}
 */
export function sortItems(items = [], sortBy = SORT_OPTIONS.EXPIRY_ASC) {
  const sorted = [...items];

  return sorted.sort((a, b) => {
    switch (sortBy) {
      case SORT_OPTIONS.EXPIRY_ASC: {
        const dateA = parseLocalDate(a.expiryDate)?.getTime() || 0;
        const dateB = parseLocalDate(b.expiryDate)?.getTime() || 0;
        return dateA - dateB;
      }
      case SORT_OPTIONS.EXPIRY_DESC: {
        const dateA = parseLocalDate(a.expiryDate)?.getTime() || 0;
        const dateB = parseLocalDate(b.expiryDate)?.getTime() || 0;
        return dateB - dateA;
      }
      case SORT_OPTIONS.CREATED_DESC: {
        const timeA = new Date(a.createdAt || 0).getTime();
        const timeB = new Date(b.createdAt || 0).getTime();
        return timeB - timeA;
      }
      case SORT_OPTIONS.NAME_ASC: {
        return (a.name || '').localeCompare(b.name || '', undefined, {
          sensitivity: 'base'
        });
      }
      default:
        return 0;
    }
  });
}
