import type { User, Session } from '@supabase/supabase-js';

export enum AppState {
  IDLE,
  READY,
  GENERATING,
  DONE,
  ERROR,
}

export interface Profile {
  id: string;
  updated_at: string;
  subscription_plan: 'free' | 'pro' | 'enterprise';
  generation_credits: number;
}
