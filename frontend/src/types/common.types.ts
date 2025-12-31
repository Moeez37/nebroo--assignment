// Common types used across the application

export type View = 'products' | 'orders' | 'modify';

export interface LoadingState {
  loading: boolean;
  error: string | null;
}

