// Klaviyo-related types

export interface KlaviyoEventProperties {
  shopify_order_id: string;
  username: string;
  [key: string]: any;
}

export interface SendEventOptions {
  eventName: string;
  properties: KlaviyoEventProperties;
  modificationType?: string;
}

export type OrderModificationType = 'discount' | 'add-item' | 'remove-item';

