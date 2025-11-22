/**
 * Common mocks for testing
 */

import { jest } from '@jest/globals'

/**
 * Mock Next.js server components
 */
export const mockNextServer = {
  redirect: jest.fn(),
  notFound: jest.fn(),
}

/**
 * Mock Supabase
 */
export const mockSupabase = {
  createClient: jest.fn(),
  getUser: jest.fn(),
  getUserProfile: jest.fn(),
  incrementUsage: jest.fn(),
  checkAndResetUsage: jest.fn(),
}

/**
 * Mock OpenAI
 */
export const mockOpenAI = {
  generateFormula: jest.fn(),
}

/**
 * Mock Redis/Upstash
 */
export const mockRedis = {
  get: jest.fn(),
  set: jest.fn(),
  setex: jest.fn(),
  del: jest.fn(),
  exists: jest.fn(),
}

/**
 * Mock Rate Limiter
 */
export const mockRateLimiter = {
  limit: jest.fn<() => Promise<{ success: boolean; limit: number; remaining: number; reset: number }>>().mockResolvedValue({
    success: true,
    limit: 3,
    remaining: 2,
    reset: Date.now() + 86400000,
  }),
}

/**
 * Reset all mocks
 */
export function resetAllMocks(): void {
  jest.clearAllMocks()
  mockSupabase.getUser.mockReset()
  mockSupabase.getUserProfile.mockReset()
  mockOpenAI.generateFormula.mockReset()
  mockRedis.get.mockReset()
  mockRedis.set.mockReset()
  mockRateLimiter.limit.mockReset()
}

