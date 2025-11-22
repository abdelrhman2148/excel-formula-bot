/**
 * User-related type definitions
 */

import { User as SupabaseUser } from '@supabase/supabase-js'

/**
 * User profile from database
 */
export interface UserProfile {
  id: string
  email: string
  is_premium: boolean
  usage_count: number
  last_reset: string
  stripe_customer_id: string | null
  version: number
  created_at: string
  updated_at: string
}

/**
 * User with profile information
 */
export interface UserWithProfile {
  user: SupabaseUser
  profile: UserProfile | null
}

/**
 * User session information
 */
export interface UserSession {
  user: SupabaseUser | null
  profile: UserProfile | null
}

/**
 * User usage information
 */
export interface UserUsage {
  usage_count: number
  limit: number
  remaining: number
  is_premium: boolean
  last_reset: string
}


