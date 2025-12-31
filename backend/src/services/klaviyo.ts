import axios from 'axios';
import { config } from '../config/credentials';
import {
  KlaviyoEventProperties,
  SendEventOptions,
  OrderModificationType,
} from '../types';
import { generateEventId, isEventSent, markEventAsSent } from '../utils';

export type { KlaviyoEventProperties, SendEventOptions };

export async function sendEvent(options: SendEventOptions): Promise<void> {
  const { eventName, properties, modificationType } = options;
  const { shopify_order_id, username } = properties;

  const eventId = generateEventId(eventName, shopify_order_id, modificationType);

  if (isEventSent(eventId)) {
    console.log(`Event ${eventId} already sent, skipping to prevent duplicate`);
    return;
  }

  // Create profile identifier using username as external_id
  // If email is available, use it; otherwise use external_id
  const profileIdentifier: { email?: string; external_id?: string } = {};
  if (config.user.email && config.user.email !== 'developer@example.com') {
    profileIdentifier.email = config.user.email;
  } else {
    profileIdentifier.external_id = username;
  }

  const payload = {
    data: {
      type: 'event',
      attributes: {
        properties: {
          ...properties,
          shopify_order_id,
          username,
        },
        metric: {
          data: {
            type: 'metric',
            attributes: {
              name: eventName,
            },
          },
        },
        profile: {
          data: {
            type: 'profile',
            attributes: profileIdentifier,
          },
        },
        unique_id: eventId,
      },
    },
  };

  try {
    const response = await axios.post(
      config.klaviyo.apiEndpoint,
      payload,
      {
        headers: {
          'Authorization': `Klaviyo-API-Key ${config.klaviyo.privateKey}`,
          'revision': '2024-01-15',
          'Content-Type': 'application/json',
        },
      }
    );

    markEventAsSent(eventId);
    console.log(`Klaviyo event sent successfully: ${eventId}`);
  } catch (error: any) {
    if (error.response?.status === 409 || error.response?.data?.errors?.[0]?.detail?.includes('duplicate')) {
      console.log(`Event ${eventId} is duplicate, marking as sent`);
      markEventAsSent(eventId);
      return;
    }

    console.error('Error sending Klaviyo event:', error.response?.data || error.message);
    throw new Error(`Failed to send Klaviyo event: ${error.response?.data?.errors?.[0]?.detail || error.message}`);
  }
}

export async function sendOrderCreatedEvent(orderId: string, orderDetails: any): Promise<void> {
  await sendEvent({
    eventName: 'Order Created',
    properties: {
      shopify_order_id: orderId,
      username: config.user.username,
      total: orderDetails.totalPriceSet?.shopMoney?.amount || '0',
      currency: orderDetails.totalPriceSet?.shopMoney?.currencyCode || 'USD',
      items: orderDetails.lineItems?.map((item: any) => ({
        title: item.title,
        quantity: item.quantity,
        price: item.originalUnitPriceSet?.shopMoney?.amount || '0',
      })) || [],
    },
  });
}

export async function sendOrderModifiedEvent(
  orderId: string,
  modificationType: OrderModificationType,
  orderDetails: any
): Promise<void> {
  await sendEvent({
    eventName: 'Order Modified',
    properties: {
      shopify_order_id: orderId,
      username: config.user.username,
      modification_type: modificationType,
      total: orderDetails.totalPriceSet?.shopMoney?.amount || '0',
      currency: orderDetails.totalPriceSet?.shopMoney?.currencyCode || 'USD',
      items: orderDetails.lineItems?.map((item: any) => ({
        title: item.title,
        quantity: item.quantity,
        price: item.originalUnitPriceSet?.shopMoney?.amount || '0',
      })) || [],
    },
    modificationType,
  });
}

