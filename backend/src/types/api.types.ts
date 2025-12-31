// API request/response types

import { Order, Product } from './shopify.types';
import { OrderModificationType } from './klaviyo.types';

// Request types
export interface CreateOrderRequest {
  lineItems: Array<{ variantId: string; quantity: number }>;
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

export interface HealthCheckResponse {
  status: string;
  username: string;
  version?: string;
}

// Controller types
export interface OrderController {
  getOrders: () => Promise<Order[]>;
  createOrder: (input: CreateOrderRequest) => Promise<Order>;
  modifyOrder: (orderId: string, input: ModifyOrderRequest) => Promise<Order>;
}

export interface ProductController {
  getProducts: () => Promise<Product[]>;
}

