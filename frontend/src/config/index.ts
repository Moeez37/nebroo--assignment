export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export const API_ENDPOINTS = {
  PRODUCTS: '/products',
  ORDERS: '/orders',
} as const;

export const ORDER_ACTIONS = {
  APPLY_DISCOUNT: 'apply-discount',
  REMOVE_ITEM: 'remove-item',
  ADD_ITEM: 'add-item',
  REMOVE_DISCOUNT: 'remove-discount',
} as const;

export type OrderAction = typeof ORDER_ACTIONS[keyof typeof ORDER_ACTIONS];

export const DISCOUNT_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED_AMOUNT: 'FIXED_AMOUNT',
} as const;

export type DiscountType = typeof DISCOUNT_TYPES[keyof typeof DISCOUNT_TYPES];

