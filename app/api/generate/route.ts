import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, getUserProfile, checkAndResetUsage, incrementUsage } from '@/lib/supabase/db'
import { generateFormula } from '@/lib/openai'
import { recordUsage } from '@/lib/supabase/usage'
import { guestRatelimit } from '@/lib/ratelimit'
import { validateGenerateInput } from '@/lib/validation/schemas'
import { extractClientIP } from '@/lib/security/ip-extraction'
import { enforceRequestLimits, validateContentType } from '@/lib/security/request-limits'
import { requestLogger } from '@/lib/logger/middleware'
import { handleError } from '@/lib/errors/handler'
import { ValidationError, RateLimitError, PaymentRequiredError } from '@/lib/errors/types'
import { getCachedFormula, cacheFormula } from '@/lib/cache/formula-cache'
import { shouldProcessRequest, clearDedupLock } from '@/lib/cache/deduplication'
import { recordCacheHit, recordCacheMiss } from '@/lib/analytics/metrics'
import { trackFormulaGenerated } from '@/lib/analytics/events'

export async function POST(req: NextRequest) {
  return requestLogger(req, async (req) => {
    try {
    // 1. Enforce request size limits
    const sizeCheck = await enforceRequestLimits(req)
    if (sizeCheck) {
      return sizeCheck
    }

    // 2. Validate content type
    const contentTypeCheck = validateContentType(req)
    if (contentTypeCheck) {
      return contentTypeCheck
    }

    // 3. Parse and validate request body
    let body: unknown
    try {
      body = await req.json()
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    // 4. Validate input with Zod schema
    const validation = validateGenerateInput(body)
    if (!validation.success) {
      throw new ValidationError(validation.error || 'Invalid input')
    }

    const { input, platform } = validation.data!

    // Check for duplicate request (deduplication)
    const user = await getCurrentUser()
    const isDuplicate = !(await shouldProcessRequest(input, platform, user?.id))
    
    if (isDuplicate) {
      // Return cached result if available, otherwise return error
      const cached = await getCachedFormula(input, platform)
      if (cached) {
        const response = NextResponse.json(cached)
        response.headers.set('x-cache', 'HIT')
        response.headers.set('x-deduplicated', 'true')
        return response
      }
      // If no cache and request is processing, wait a bit and retry cache
      await new Promise(resolve => setTimeout(resolve, 500))
      const retryCached = await getCachedFormula(input, platform)
      if (retryCached) {
        const response = NextResponse.json(retryCached)
        response.headers.set('x-cache', 'HIT')
        response.headers.set('x-deduplicated', 'true')
        return response
      }
      return NextResponse.json(
        { error: 'Request is already being processed. Please wait a moment and try again.' },
        { status: 409 }
      )
    }

    // 5. Guest Logic (IP-based limiting via Upstash)
    if (!user) {
      const ip = extractClientIP(req)
      
      const { success, limit, remaining } = await guestRatelimit.limit(ip)
      
      if (!success) {
        throw new RateLimitError('Daily limit reached. Sign up to get 5 more formulas per day!', {
          limit,
          remaining: 0,
        })
      }
    }

    // 2. Registered Free User Logic
    if (user) {
      await checkAndResetUsage(user.id)
      const profile = await getUserProfile(user.id)

      if (profile && !profile.is_premium) {
        if (profile.usage_count >= 5) {
          throw new PaymentRequiredError('Daily limit reached. Upgrade to premium for unlimited formulas!', {
            usage_count: profile.usage_count,
            limit: 5,
          })
        }

        // Increment usage count
        await incrementUsage(user.id)
      }
    }

    // 6. Check cache first
    const cachedResult = await getCachedFormula(input, platform)
    let wasCached = false
    let result: { formula: string; explanation: string; complexity: 'Basic' | 'Intermediate' | 'Advanced' }

    if (cachedResult) {
      wasCached = true
      recordCacheHit()
      result = cachedResult
    } else {
      recordCacheMiss()
      // 7. Execute AI Call (cache miss)
      const aiResult = await generateFormula(input, platform)

      if ('error' in aiResult) {
        throw new ValidationError(aiResult.error)
      }

      result = aiResult

      // Cache the result (non-blocking)
      cacheFormula(input, platform, result).catch(() => {
        // Ignore cache errors
      })
    }

    // Track analytics
    trackFormulaGenerated(
      platform,
      result.complexity || 'Unknown',
      wasCached,
      {
        userId: user?.id,
      }
    )

    // 8. Record usage in history (non-blocking)
    if (user && result.complexity) {
      recordUsage(user.id, input, platform, result.complexity).catch(() => {
        // Log but don't fail the request - error already logged in recordUsage
      })
    }

    // Clear deduplication lock
    clearDedupLock(input, platform, user?.id).catch(() => {
      // Ignore errors
    })

    const response = NextResponse.json(result)
    
    // Add cache header for analytics
    response.headers.set('x-cache', wasCached ? 'HIT' : 'MISS')
    
    return response
  } catch (error) {
    const requestId = req.headers.get('x-request-id') || undefined
    return handleError(error, requestId)
  }
  })
}

