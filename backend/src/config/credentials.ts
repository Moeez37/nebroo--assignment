import dotenv from 'dotenv';
import { AppConfig } from '../types';

dotenv.config();

function getUsernameFromEmail(email: string): string {
  return email.split('@')[0];
}

export const config: AppConfig = {
  shopify: {
    storeUrl: process.env.SHOPIFY_STORE_URL || '',
    adminApiToken: process.env.SHOPIFY_ADMIN_API_TOKEN || '',
    graphqlEndpoint: `https://${process.env.SHOPIFY_STORE_URL}/admin/api/2024-01/graphql.json`,
  },
  klaviyo: {
    publicKey: process.env.KLAVIYO_PUBLIC_KEY || '',
    privateKey: process.env.KLAVIYO_PRIVATE_KEY || '',
    apiEndpoint: 'https://a.klaviyo.com/api/events/',
  },
  user: {
    email: process.env.USER_EMAIL || 'haydermoeez@gmail.com',
    username: process.env.USERNAME || process.env.USER_EMAIL?.split('@')[0] || 'moeez',
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
  },
};

// Validate required credentials
if (!config.shopify.storeUrl || !config.shopify.adminApiToken) {
  throw new Error('Missing required Shopify credentials');
}

if (!config.klaviyo.publicKey || !config.klaviyo.privateKey) {
  throw new Error('Missing required Klaviyo credentials');
}

