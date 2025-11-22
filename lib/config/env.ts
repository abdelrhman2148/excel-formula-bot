/**
 * Environment variable validation
 * Validates all required environment variables on startup
 */

const requiredEnvVars = {
  // OpenAI (required for core functionality)
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  
  // Supabase (required for auth and database)
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  
  // App URL (required for redirects)
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  
  // Upstash (optional but recommended)
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  
  // Stripe (optional, required for payments)
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
} as const

interface EnvValidationResult {
  valid: boolean
  missing: string[]
  warnings: string[]
}

/**
 * Validate environment variables
 * Returns validation result with missing and optional variables
 */
export function validateEnv(): EnvValidationResult {
  const missing: string[] = []
  const warnings: string[] = []

  // Required for core functionality
  const coreRequired = [
    'OPENAI_API_KEY',
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ]

  for (const key of coreRequired) {
    if (!requiredEnvVars[key as keyof typeof requiredEnvVars]) {
      missing.push(key)
    }
  }

  // Optional but recommended
  if (!requiredEnvVars.UPSTASH_REDIS_REST_URL || !requiredEnvVars.UPSTASH_REDIS_REST_TOKEN) {
    warnings.push('UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are recommended for rate limiting')
  }

  // Required for payments
  if (!requiredEnvVars.STRIPE_SECRET_KEY || !requiredEnvVars.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    warnings.push('Stripe keys are required for payment functionality')
  }

  if (!requiredEnvVars.STRIPE_WEBHOOK_SECRET) {
    warnings.push('STRIPE_WEBHOOK_SECRET is required for webhook processing')
  }

  return {
    valid: missing.length === 0,
    missing,
    warnings,
  }
}

/**
 * Get validated environment variable
 * Throws error if variable is missing
 */
export function getEnvVar(key: keyof typeof requiredEnvVars): string {
  const value = requiredEnvVars[key]
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

/**
 * Check if we're in production
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production'
}

/**
 * Check if we're in development
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development'
}


