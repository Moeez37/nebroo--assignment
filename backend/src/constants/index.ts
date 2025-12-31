// Application constants

export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

export const HEALTH_CHECK_PATH = '/health';

// Order modification actions
export const ORDER_ACTIONS = {
  APPLY_DISCOUNT: 'apply-discount',
  REMOVE_ITEM: 'remove-item',
  ADD_ITEM: 'add-item',
} as const;

export type OrderAction = typeof ORDER_ACTIONS[keyof typeof ORDER_ACTIONS];

// Discount types
export const DISCOUNT_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED_AMOUNT: 'FIXED_AMOUNT',
} as const;

export type DiscountType = typeof DISCOUNT_TYPES[keyof typeof DISCOUNT_TYPES];

