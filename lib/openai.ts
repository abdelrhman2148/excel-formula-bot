import OpenAI from 'openai'
import { retry, retryWithTimeout } from './resilience/retry'
import { circuitBreakers } from './resilience/circuit-breaker'
import { log, loggerHelpers } from './logger'
import { ExternalServiceError, TimeoutError } from './errors/types'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 30000, // 30 second timeout
})

export interface FormulaResponse {
  formula: string
  explanation: string
  complexity: 'Basic' | 'Intermediate' | 'Advanced'
}

export interface FormulaError {
  error: string
}

const OPENAI_TIMEOUT = 30000 // 30 seconds

/**
 * Generate an Excel or Google Sheets formula from user input using OpenAI
 * 
 * @param userInput - The user's description of their spreadsheet problem
 * @param platform - The target platform ('excel' or 'google-sheets')
 * @returns Promise resolving to FormulaResponse with formula, explanation, and complexity, or FormulaError if generation fails
 * 
 * @example
 * ```typescript
 * const result = await generateFormula('How to sum column A?', 'excel')
 * if ('formula' in result) {
 *   console.log(result.formula) // =SUM(A:A)
 * }
 * ```
 */
export async function generateFormula(
  userInput: string,
  platform: 'excel' | 'google-sheets'
): Promise<FormulaResponse | FormulaError> {
  const systemPrompt = `You are an expert ${platform === 'excel' ? 'Excel' : 'Google Sheets'} consultant.

Your goal is to solve the user's problem with a formula.

You must respond in valid JSON format ONLY.

Structure:
{
  "formula": "THE_FORMULA_HERE",
  "explanation": "A 1-sentence explanation of how it works.",
  "complexity": "Basic" | "Intermediate" | "Advanced"
}

If the user input is nonsense or unrelated to spreadsheets, return:
{ "error": "Please ask a valid spreadsheet question." }`

  const startTime = Date.now()

  try {
    // Use circuit breaker to protect against cascading failures
    const result = await circuitBreakers.openai.execute(async () => {
      // Use retry with timeout for resilience
      return await retryWithTimeout(
        async () => {
          const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userInput },
            ],
            temperature: 0.1,
            response_format: { type: 'json_object' },
          })

          return completion
        },
        OPENAI_TIMEOUT,
        {
          maxAttempts: 3,
          initialDelay: 1000,
          retryable: (error) => {
            // Retry on network errors, timeouts, and rate limits
            if (error instanceof Error) {
              return (
                error.message.includes('timeout') ||
                error.message.includes('network') ||
                error.message.includes('rate limit') ||
                error.message.includes('ECONNREFUSED')
              )
            }
            return false
          },
        }
      )
    })

    const duration = Date.now() - startTime
    loggerHelpers.logExternalAPI('OpenAI', 'chat.completions', duration, true)

    const content = result.choices[0]?.message?.content
    if (!content) {
      return { error: 'Failed to generate formula. Please try again.' }
    }

    let parsed: FormulaResponse | FormulaError
    try {
      parsed = JSON.parse(content) as FormulaResponse | FormulaError
    } catch (parseError) {
      log.error({ parseError, content }, 'Failed to parse OpenAI response')
      return { error: 'Invalid response from AI. Please try again.' }
    }

    // Validate response structure
    if ('error' in parsed) {
      return parsed
    }

    if (!parsed.formula || !parsed.explanation || !parsed.complexity) {
      return { error: 'Invalid response format. Please try again.' }
    }

    return parsed
  } catch (error) {
    const duration = Date.now() - startTime
    loggerHelpers.logExternalAPI('OpenAI', 'chat.completions', duration, false)

    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('timeout') || error.message.includes('timed out')) {
        throw new TimeoutError('OpenAI', OPENAI_TIMEOUT, { userInput, platform })
      }
      if (error.message.includes('rate limit')) {
        throw new ExternalServiceError('OpenAI', 'Rate limit exceeded. Please try again later.', {
          userInput,
          platform,
        })
      }
      if (error.message.includes('Circuit breaker')) {
        throw new ExternalServiceError(
          'OpenAI',
          'Service temporarily unavailable. Please try again later.',
          { userInput, platform }
        )
      }
    }

    // Generic error
    throw new ExternalServiceError('OpenAI', 'Failed to generate formula', {
      userInput,
      platform,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

