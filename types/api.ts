/**
 * API-related type definitions
 */

/**
 * Formula generation request
 */
export interface GenerateFormulaRequest {
  input: string
  platform: 'excel' | 'google-sheets'
}

/**
 * Formula generation response
 */
export interface GenerateFormulaResponse {
  formula: string
  explanation: string
  complexity: 'Basic' | 'Intermediate' | 'Advanced'
}

/**
 * Error response
 */
export interface ErrorResponse {
  error: string
  requestId?: string
  code?: string
}

/**
 * Rate limit response
 */
export interface RateLimitResponse {
  error: string
  limit: number
  remaining: number
  reset?: number
}

/**
 * Payment required response
 */
export interface PaymentRequiredResponse {
  error: string
  usage_count: number
  limit: number
}

/**
 * Health check response
 */
export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
  services: {
    openai: 'up' | 'down'
    supabase: 'up' | 'down'
    redis: 'up' | 'down'
  }
  timestamp: string
}

/**
 * Usage information response
 */
export interface UsageResponse {
  usage_count: number
  limit: number
  remaining: number
  is_premium: boolean
  last_reset: string
}


