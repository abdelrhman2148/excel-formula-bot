/**
 * Formula-related type definitions
 */

/**
 * Formula platform
 */
export type FormulaPlatform = 'excel' | 'google-sheets'

/**
 * Formula complexity level
 */
export type FormulaComplexity = 'Basic' | 'Intermediate' | 'Advanced'

/**
 * Formula response from AI
 */
export interface FormulaResponse {
  formula: string
  explanation: string
  complexity: FormulaComplexity
}

/**
 * Formula with metadata
 */
export interface FormulaWithMetadata extends FormulaResponse {
  platform: FormulaPlatform
  input: string
  cached: boolean
  generated_at: string
}

/**
 * Cached formula entry
 */
export interface CachedFormula {
  input: string
  platform: FormulaPlatform
  result: FormulaResponse
  cached_at: number
  expires_at: number
}


