import { createClient } from '@supabase/supabase-js'

// Supabase client for client-side operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

// Supabase admin client (server-side only)
export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

// Types based on our schema
export type UserRole = 'user' | 'admin'
export type UserPlan = 'free' | 'pro'
export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'pending'
export type BillingCycle = 'monthly' | 'yearly' | 'quarterly' | 'one-time'
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'refunded'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  plan: UserPlan
  pro_expires_at: string | null
  is_blocked: boolean
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  service_name: string
  service_url: string | null
  amount: number
  currency: string
  billing_cycle: BillingCycle
  next_billing_date: string | null
  auto_renew: boolean
  status: SubscriptionStatus
  notes: string | null
  source: 'manual' | 'gmail'
  email_matched: string | null
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  user_id: string
  payu_txn_id: string | null
  amount: number
  currency: string
  status: PaymentStatus
  plan: UserPlan
  payment_date: string
  meta_data: Record<string, any> | null
}

export interface GmailToken {
  id: string
  user_id: string
  access_token: string | null
  refresh_token: string | null
  token_expiry: string | null
  scopes: string[]
  created_at: string
  updated_at: string
}