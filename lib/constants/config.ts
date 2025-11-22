/**
 * Application configuration constants
 */

/**
 * Supported platforms
 */
export const PLATFORMS = ['excel', 'google-sheets'] as const

export type Platform = typeof PLATFORMS[number]

/**
 * Formula complexity levels
 */
export const COMPLEXITY_LEVELS = ['Basic', 'Intermediate', 'Advanced'] as const

export type ComplexityLevel = typeof COMPLEXITY_LEVELS[number]

/**
 * Application URLs
 */
export const APP_URLS = {
  HOME: '/',
  ADMIN: '/admin/dashboard',
  PRIVACY: '/privacy',
  TERMS: '/terms',
} as const

/**
 * External service URLs
 */
export const EXTERNAL_URLS = {
  STRIPE_CHECKOUT: 'https://checkout.stripe.com',
  SUPABASE_DASHBOARD: 'https://supabase.com/dashboard',
} as const

/**
 * Feature flags
 */
export const FEATURE_FLAGS = {
  ENABLE_ANALYTICS: process.env.NODE_ENV === 'production',
  ENABLE_CACHING: true,
  ENABLE_DEDUPLICATION: true,
  ENABLE_MONITORING: true,
} as const


