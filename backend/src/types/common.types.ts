// Common types used across the application

export interface AppConfig {
  shopify: {
    storeUrl: string;
    adminApiToken: string;
    graphqlEndpoint: string;
  };
  klaviyo: {
    publicKey: string;
    privateKey: string;
    apiEndpoint: string;
  };
  user: {
    email: string;
    username: string;
  };
  server: {
    port: number;
  };
}

