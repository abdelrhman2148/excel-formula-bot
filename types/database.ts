/**
 * Database-related type definitions
 */

/**
 * Database profile row
 */
export interface DatabaseProfile {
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
 * Usage history record
 */
export interface UsageHistory {
  id: string
  user_id: string
  input: string
  platform: 'excel' | 'google-sheets'
  complexity: 'Basic' | 'Intermediate' | 'Advanced'
  created_at: string
}

/**
 * Webhook event record
 */
export interface WebhookEvent {
  id: string
  event_id: string
  event_type: string
  processed: boolean
  metadata: Record<string, unknown> | null
  created_at: string
}

/**
 * Database query result
 */
export interface DatabaseResult<T> {
  data: T | null
  error: Error | null
}

/**
 * Database update result
 */
export interface DatabaseUpdateResult {
  success: boolean
  error?: Error
  data?: unknown
}


