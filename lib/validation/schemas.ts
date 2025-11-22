import { z } from 'zod'
import { MAX_INPUT_LENGTH, ERROR_MESSAGES } from '@/lib/constants'

/**
 * Schema for formula generation request
 */
export const generateFormulaSchema = z.object({
  input: z
    .string()
    .min(1, ERROR_MESSAGES.INVALID_INPUT)
    .max(MAX_INPUT_LENGTH, ERROR_MESSAGES.INPUT_TOO_LONG)
    .trim()
    .refine(
      (val) => val.length > 0,
      ERROR_MESSAGES.EMPTY_INPUT
    ),
  platform: z
    .enum(['excel', 'google-sheets'], {
      message: ERROR_MESSAGES.INVALID_PLATFORM,
    })
    .default('excel'),
})

export type GenerateFormulaInput = z.infer<typeof generateFormulaSchema>

/**
 * Schema for Stripe checkout creation
 */
export const createCheckoutSchema = z.object({
  // No body needed, user comes from auth
})

/**
 * Schema for webhook event validation
 */
export const webhookEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.unknown(), // Use unknown instead of any for better type safety
})

/**
 * Input sanitization helper
 * Removes potentially dangerous characters while preserving formula syntax
 */
export function sanitizeInput(input: string): string {
  // Remove null bytes and control characters (except newlines and tabs)
  let sanitized = input.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '')
  
  // Trim whitespace
  sanitized = sanitized.trim()
  
  // Limit length
  if (sanitized.length > MAX_INPUT_LENGTH) {
    sanitized = sanitized.substring(0, MAX_INPUT_LENGTH)
  }
  
  return sanitized
}

/**
 * Validate and sanitize formula generation input
 * 
 * @param data - The input data to validate (typically from request body)
 * @returns Object with success flag, validated data, or error message
 * 
 * @example
 * ```typescript
 * const result = validateGenerateInput({ input: 'Sum column A', platform: 'excel' })
 * if (result.success) {
 *   console.log(result.data.input) // 'Sum column A'
 * } else {
 *   console.error(result.error) // Error message
 * }
 * ```
 */
export function validateGenerateInput(data: unknown): {
  success: boolean
  data?: GenerateFormulaInput
  error?: string
} {
  try {
    const parsed = generateFormulaSchema.parse(data)
    // Sanitize the input
    parsed.input = sanitizeInput(parsed.input)
    return { success: true, data: parsed }
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Get the first meaningful error message
      const firstError = error.issues.find((e) => e.message) || error.issues[0]
      return {
        success: false,
        error: firstError?.message || 'Invalid input format',
      }
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Invalid input format',
    }
  }
}

