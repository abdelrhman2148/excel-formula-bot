/**
 * Startup validation
 * Validates environment variables and critical dependencies on app startup
 * This should be called early in the application lifecycle
 */

import { validateEnv } from './env'

let validated = false

/**
 * Validate environment on startup
 * Call this in middleware or early in app initialization
 */
export function validateStartup(): void {
  if (validated) {
    return // Only validate once
  }

  const result = validateEnv()

  if (!result.valid) {
    const missingVars = result.missing.join(', ')
    console.error('❌ CRITICAL: Missing required environment variables:', missingVars)
    console.error('Please check your .env.local file and ensure all required variables are set.')
    
    // In production, we might want to throw an error
    // In development, we log but continue (for easier testing)
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing required environment variables: ${missingVars}`)
    }
  }

  if (result.warnings.length > 0) {
    console.warn('⚠️  Warnings:')
    result.warnings.forEach((warning) => {
      console.warn(`  - ${warning}`)
    })
  }

  if (result.valid) {
    console.log('✅ Environment validation passed')
  }

  validated = true
}


