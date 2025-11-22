/**
 * Unit tests for /api/generate route
 */

// Mock Next.js server before importing route
jest.mock('next/server', () => {
  // Create a proper Headers-like object
  const createHeaders = (init?: HeadersInit) => {
    const headers = new Headers(init)
    return {
      get: (name: string) => headers.get(name),
      set: (name: string, value: string) => headers.set(name, value),
      has: (name: string) => headers.has(name),
      delete: (name: string) => headers.delete(name),
      forEach: (callback: (value: string, key: string) => void) => headers.forEach(callback),
    }
  }

  return {
    NextRequest: class NextRequest {
      constructor(public url: string, public init?: RequestInit) {
        this.headers = createHeaders(init?.headers) as Headers
        this.method = init?.method || 'GET'
        this.body = init?.body ?? null
        // Mock nextUrl for NextRequest
        this.nextUrl = {
          pathname: new URL(url).pathname,
          searchParams: new URLSearchParams(),
        }
      }
      headers: Headers
      method: string
      body: BodyInit | null
      nextUrl: { pathname: string; searchParams: URLSearchParams }
      async json() {
        return JSON.parse(this.body as string)
      }
    },
    NextResponse: {
      json: (body: unknown, init?: ResponseInit) => {
        const headers = createHeaders({
          'Content-Type': 'application/json',
          ...(init?.headers as HeadersInit),
        })
        const response = {
          status: init?.status || 200,
          statusText: init?.statusText || 'OK',
          headers,
          async json() {
            return body
          },
        }
        return response
      },
    },
  }
})

import { POST } from '@/app/api/generate/route'
import { createMockRequest } from '../utils/test-helpers'

// Mock dependencies
jest.mock('@/lib/supabase/db', () => ({
  getCurrentUser: jest.fn(),
  getUserProfile: jest.fn(),
  checkAndResetUsage: jest.fn(),
  incrementUsage: jest.fn(),
}))

jest.mock('@/lib/openai', () => ({
  generateFormula: jest.fn(),
}))

jest.mock('@/lib/ratelimit', () => ({
  guestRatelimit: {
    limit: jest.fn(),
  },
}))

jest.mock('@/lib/cache/formula-cache', () => ({
  getCachedFormula: jest.fn(),
  cacheFormula: jest.fn(),
}))

jest.mock('@/lib/cache/deduplication', () => ({
  shouldProcessRequest: jest.fn(),
  clearDedupLock: jest.fn(),
}))

jest.mock('@/lib/analytics/metrics', () => ({
  recordCacheHit: jest.fn(),
  recordCacheMiss: jest.fn(),
}))

jest.mock('@/lib/analytics/events', () => ({
  trackFormulaGenerated: jest.fn(),
}))

import { getCurrentUser } from '@/lib/supabase/db'
import { generateFormula } from '@/lib/openai'
import { guestRatelimit } from '@/lib/ratelimit'
import { getCachedFormula } from '@/lib/cache/formula-cache'
import { shouldProcessRequest } from '@/lib/cache/deduplication'

describe('/api/generate', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Input Validation', () => {
    it('should reject empty input', async () => {
      const req = createMockRequest({ input: '', platform: 'excel' })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBeDefined()
    })

    it('should reject invalid platform', async () => {
      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'invalid',
      })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBeDefined()
    })

    it('should reject missing input', async () => {
      const req = createMockRequest({ platform: 'excel' })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBeDefined()
    })
  })

  describe('Rate Limiting', () => {
    it('should rate limit guest users', async () => {
      ;(getCurrentUser as jest.Mock).mockResolvedValue(null)
      ;(shouldProcessRequest as jest.Mock).mockResolvedValue(true)
      ;(guestRatelimit.limit as jest.Mock).mockResolvedValue({
        success: false,
        limit: 3,
        remaining: 0,
      })
      ;(getCachedFormula as jest.Mock).mockResolvedValue(null)

      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'excel',
      })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(429)
      expect(data.error).toContain('rate limit')
    })

    it('should allow guest users within limit', async () => {
      ;(getCurrentUser as jest.Mock).mockResolvedValue(null)
      ;(shouldProcessRequest as jest.Mock).mockResolvedValue(true)
      ;(guestRatelimit.limit as jest.Mock).mockResolvedValue({
        success: true,
        limit: 3,
        remaining: 2,
      })
      ;(getCachedFormula as jest.Mock).mockResolvedValue(null)
      ;(generateFormula as jest.Mock).mockResolvedValue({
        formula: '=SUM(A:A)',
        explanation: 'Sums column A',
        complexity: 'Basic',
      })

      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'excel',
      })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.formula).toBeDefined()
    })
  })

  describe('Caching', () => {
    it('should return cached formula if available', async () => {
      const cachedResult = {
        formula: '=SUM(A:A)',
        explanation: 'Sums column A',
        complexity: 'Basic',
      }

      ;(getCurrentUser as jest.Mock).mockResolvedValue(null)
      ;(shouldProcessRequest as jest.Mock).mockResolvedValue(true)
      ;(guestRatelimit.limit as jest.Mock).mockResolvedValue({
        success: true,
        limit: 3,
        remaining: 2,
      })
      ;(getCachedFormula as jest.Mock).mockResolvedValue(cachedResult)

      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'excel',
      })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(cachedResult)
      expect(response.headers.get('x-cache')).toBe('HIT')
      expect(generateFormula).not.toHaveBeenCalled()
    })

    it('should call OpenAI if cache miss', async () => {
      const aiResult = {
        formula: '=SUM(A:A)',
        explanation: 'Sums column A',
        complexity: 'Basic',
      }

      ;(getCurrentUser as jest.Mock).mockResolvedValue(null)
      ;(shouldProcessRequest as jest.Mock).mockResolvedValue(true)
      ;(guestRatelimit.limit as jest.Mock).mockResolvedValue({
        success: true,
        limit: 3,
        remaining: 2,
      })
      ;(getCachedFormula as jest.Mock).mockResolvedValue(null)
      ;(generateFormula as jest.Mock).mockResolvedValue(aiResult)

      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'excel',
      })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(aiResult)
      expect(response.headers.get('x-cache')).toBe('MISS')
      expect(generateFormula).toHaveBeenCalled()
    })
  })

  describe('User Authentication', () => {
    it('should check usage for free users', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' }
      const mockProfile = {
        id: 'user-123',
        is_premium: false,
        usage_count: 3,
      }

      ;(getCurrentUser as jest.Mock).mockResolvedValue(mockUser)
      ;(shouldProcessRequest as jest.Mock).mockResolvedValue(true)
      ;(getCachedFormula as jest.Mock).mockResolvedValue(null)

      const { getUserProfile } = await import('@/lib/supabase/db')
      ;(getUserProfile as jest.Mock).mockResolvedValue(mockProfile)

      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'excel',
      })
      const response = await POST(req)
      const data = await response.json()

      // Should allow since usage_count (3) < limit (5)
      expect(response.status).toBe(200)
    })

    it('should reject free users at limit', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' }
      const mockProfile = {
        id: 'user-123',
        is_premium: false,
        usage_count: 5,
      }

      ;(getCurrentUser as jest.Mock).mockResolvedValue(mockUser)
      ;(shouldProcessRequest as jest.Mock).mockResolvedValue(true)
      ;(getCachedFormula as jest.Mock).mockResolvedValue(null)

      const { getUserProfile } = await import('@/lib/supabase/db')
      ;(getUserProfile as jest.Mock).mockResolvedValue(mockProfile)

      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'excel',
      })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(402)
      expect(data.error).toContain('limit')
    })

    it('should allow unlimited for premium users', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' }
      const mockProfile = {
        id: 'user-123',
        is_premium: true,
        usage_count: 100,
      }

      ;(getCurrentUser as jest.Mock).mockResolvedValue(mockUser)
      ;(shouldProcessRequest as jest.Mock).mockResolvedValue(true)
      ;(getCachedFormula as jest.Mock).mockResolvedValue(null)
      ;(generateFormula as jest.Mock).mockResolvedValue({
        formula: '=SUM(A:A)',
        explanation: 'Sums column A',
        complexity: 'Basic',
      })

      const { getUserProfile } = await import('@/lib/supabase/db')
      ;(getUserProfile as jest.Mock).mockResolvedValue(mockProfile)

      const req = createMockRequest({
        input: 'How to sum?',
        platform: 'excel',
      })
      const response = await POST(req)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.formula).toBeDefined()
    })
  })
})

