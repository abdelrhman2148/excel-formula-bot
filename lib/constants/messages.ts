/**
 * User-facing messages
 * Centralized error and success messages
 */

/**
 * Error messages
 */
export const ERROR_MESSAGES = {
  INVALID_INPUT: 'Please provide a description of your spreadsheet problem',
  EMPTY_INPUT: 'Input cannot be empty',
  INPUT_TOO_LONG: `Input must be less than 2000 characters`,
  INVALID_PLATFORM: 'Platform must be either "excel" or "google-sheets"',
  RATE_LIMIT_EXCEEDED: 'Daily limit reached. Sign up to get 5 more formulas per day!',
  PAYMENT_REQUIRED: 'Daily limit reached. Upgrade to premium for unlimited formulas!',
  GENERIC_ERROR: 'An unexpected error occurred. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  SERVICE_UNAVAILABLE: 'Service temporarily unavailable. Please try again later.',
} as const

/**
 * Success messages
 */
export const SUCCESS_MESSAGES = {
  FORMULA_GENERATED: 'Formula generated successfully!',
  FORMULA_COPIED: 'Formula copied to clipboard!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PAYMENT_SUCCESS: 'Payment successful! Your account has been upgraded.',
} as const

/**
 * Info messages
 */
export const INFO_MESSAGES = {
  LOADING: 'Generating formula...',
  PROCESSING: 'Processing your request...',
  CACHED: 'Returning cached result...',
} as const


