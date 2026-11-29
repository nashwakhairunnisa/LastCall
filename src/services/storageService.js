import { STORAGE_KEY, CATEGORIES } from '../utils/constants.js';

/**
 * Reads inventory items from browser localStorage.
 * If storage is empty or uninitialized, returns an EMPTY array [].
 * Automatically catches and handles corrupted JSON or parsing errors gracefully.
 *
 * @returns {Array<object>} Stored items, or [] if empty/corrupted
 */
export function getStoredInventory() {
  if (typeof window === 'undefined' || !window.localStorage) {
    console.warn('LastCall: localStorage is not supported in this environment.');
    return [];
  }

  try {
    const rawData = window.localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      // Inventory must start strictly empty as requested
      return [];
    }

    const parsed = JSON.parse(rawData);
    if (!Array.isArray(parsed)) {
      console.warn('LastCall: Stored data was not an array. Resetting to empty list.');
      return [];
    }

    return parsed;
  } catch (error) {
    console.error('LastCall: Failed to parse stored inventory from localStorage:', error);
    // Return empty list safely without crashing the UI
    return [];
  }
}

/**
 * Saves inventory items to browser localStorage.
 * Handles storage quota limits, disabled storage, and private browsing errors.
 *
 * @param {Array<object>} items - Full items array to persist
 * @returns {{ success: boolean, error?: string }} Result status
 */
export function saveStoredInventory(items) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      success: false,
      error: 'Browser localStorage is not available or supported.'
    };
  }

  if (!Array.isArray(items)) {
    return {
      success: false,
      error: 'Invalid data format: items must be an array.'
    };
  }

  try {
    const serialized = JSON.stringify(items);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return { success: true };
  } catch (error) {
    console.error('LastCall: Error writing inventory to localStorage:', error);

    let errorMessage = 'Failed to save items to local storage.';
    if (error.name === 'QuotaExceededError' || error.code === 22) {
      errorMessage = 'Storage quota exceeded. Please free up browser storage space.';
    } else if (error.name === 'SecurityError') {
      errorMessage = 'Storage access is restricted by your browser privacy settings.';
    }

    return {
      success: false,
      error: errorMessage
    };
  }
}

/**
 * Clears the inventory stored in localStorage.
 *
 * @returns {{ success: boolean, error?: string }}
 */
export function clearStoredInventory() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { success: false, error: 'localStorage is not available.' };
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { success: true };
  } catch (error) {
    console.error('LastCall: Error clearing localStorage:', error);
    return { success: false, error: 'Failed to clear local storage.' };
  }
}

/**
 * Provides static sample data exclusively for manual testing and verification.
 * IMPORTANT: This data is NEVER automatically seeded into the user's real inventory.
 *
 * @returns {Array<object>}
 */
export function getSampleTestData() {
  const today = new Date();
  
  const formatDateOffset = (daysOffset) => {
    const date = new Date(today);
    date.setDate(date.getDate() + daysOffset);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  return [
    {
      id: 'test_item_1',
      name: 'Organic Whole Milk',
      category: CATEGORIES.FOOD_BEVERAGE,
      expiryDate: formatDateOffset(2), // Expiring in 2 days (Soon)
      openedDate: formatDateOffset(-3),
      notes: 'Refrigerator top shelf',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'test_item_2',
      name: 'Hyaluronic Acid Serum',
      category: CATEGORIES.SKINCARE_COSMETICS,
      expiryDate: formatDateOffset(60), // Safe (60 days)
      openedDate: formatDateOffset(-10),
      notes: 'PAO 12 months after opening',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'test_item_3',
      name: 'Allergy Relief Antihistamine',
      category: CATEGORIES.MEDICINE_HEALTH,
      expiryDate: formatDateOffset(-4), // Expired 4 days ago
      openedDate: null,
      notes: 'First aid cabinet in bathroom',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'test_item_4',
      name: 'Multi-Surface Disinfectant',
      category: CATEGORIES.HOUSEHOLD,
      expiryDate: formatDateOffset(180), // Safe
      openedDate: null,
      notes: 'Kitchen sink cabinet',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
}
