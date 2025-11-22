/**
 * Rate limits and size limits
 */

/**
 * Guest user rate limit (per day)
 */
export const GUEST_RATE_LIMIT = 3

/**
 * Free user rate limit (per day)
 */
export const FREE_USER_RATE_LIMIT = 5

/**
 * Premium user rate limit (unlimited)
 */
export const PREMIUM_RATE_LIMIT = Infinity

/**
 * Maximum input length for formula generation
 */
export const MAX_INPUT_LENGTH = 2000

/**
 * Maximum platform string length
 */
export const MAX_PLATFORM_LENGTH = 20

/**
 * Maximum request body size (in bytes)
 */
export const MAX_REQUEST_BODY_SIZE = 100 * 1024 // 100KB

/**
 * Request timeout (in milliseconds)
 */
export const REQUEST_TIMEOUT = 30000 // 30 seconds

/**
 * Cache TTL for formulas (in seconds)
 */
export const FORMULA_CACHE_TTL = 24 * 60 * 60 // 24 hours

/**
 * Cache TTL for user profiles (in seconds)
 */
export const PROFILE_CACHE_TTL = 5 * 60 // 5 minutes

/**
 * Deduplication lock TTL (in seconds)
 */
export const DEDUP_LOCK_TTL = 30 // 30 seconds

/**
 * Usage reset interval (in hours)
 */
export const USAGE_RESET_INTERVAL = 24 // 24 hours


