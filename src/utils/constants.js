/**
 * Constants and Enumerations for LastCall
 */

export const STORAGE_KEY = 'lastcall_inventory_v1';

export const CATEGORIES = {
  FOOD_BEVERAGE: 'Food & Beverage',
  SKINCARE_COSMETICS: 'Skincare & Cosmetics',
  MEDICINE_HEALTH: 'Medicine & Health',
  HOUSEHOLD: 'Household',
  OTHER: 'Other'
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export const EXPIRY_STATUS = {
  EXPIRED: 'EXPIRED',
  EXPIRING_SOON: 'EXPIRING_SOON',
  SAFE: 'SAFE'
};

export const STATUS_LABELS = {
  [EXPIRY_STATUS.EXPIRED]: 'Expired',
  [EXPIRY_STATUS.EXPIRING_SOON]: 'Expiring Soon',
  [EXPIRY_STATUS.SAFE]: 'Safe'
};

export const SORT_OPTIONS = {
  EXPIRY_ASC: 'EXPIRY_ASC',
  EXPIRY_DESC: 'EXPIRY_DESC',
  CREATED_DESC: 'CREATED_DESC',
  NAME_ASC: 'NAME_ASC'
};

export const STATUS_THRESHOLDS = {
  EXPIRING_SOON_DAYS: 7
};

export const MEDICAL_DISCLAIMER_TEXT =
  'Notice: Medicine tracking is strictly for personal record-keeping and reminders. It does not replace professional medical advice or official packaging guidelines.';
