import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

// Create a single supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types based on our schema
export interface Studio {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  location: string | null;
  rate_per_hour: number;
  features: string[];
  images: string[];
  is_active: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  studio_id: string;
  user_name: string;
  user_email: string;
  user_phone: string | null;
  start_ts: string;
  end_ts: string;
  hours: number;
  status: string;
  created_at: string;
}

// Derived types for forms and API responses
export interface StudioWithStats extends Studio {
  total_bookings?: number;
  total_revenue?: number;
}

export interface CreateStudioData {
  name: string;
  description: string;
  location: string;
  rate_per_hour: number;
  features: string[];
  images: string[];
}

export interface CreateBookingData {
  studio_id: string;
  user_name: string;
  user_email: string;
  user_phone?: string;
  start_ts: string;
  end_ts: string;
  hours: number;
}

// Auth types
export interface OwnerSignupData {
  email: string;
  password: string;
}

export interface OwnerLoginData {
  email: string;
  password: string;
}
