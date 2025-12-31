// API request/response types

import { Product, Order } from './shopify.types';

// Request types
export interface CreateOrderRequest {
  lineItems: Array<{
    variantId: string;
    quantity: number;
  }>;
  tags?: string[];
}

export interface ModifyOrderRequest {
  action: 'apply-discount' | 'remove-item' | 'add-item' | 'remove-discount';
  discountType?: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value?: string;
  title?: string;
  lineItemId?: string;
  variantId?: string;
  quantity?: number;
  discountApplicationIndex?: number;
}

// Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  message: string;
  statusCode?: number;
  details?: any;
}

// Re-export for convenience
export type { Product, Order };

