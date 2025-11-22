/**
 * Test utilities and helpers
 */

import { NextRequest } from 'next/server'

/**
 * Create a mock NextRequest for testing
 */
export function createMockRequest(
  body?: unknown,
  headers?: Record<string, string>
): any {
  const url = 'http://localhost:3000/api/test'
  const init: RequestInit = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  }

  if (body) {
    init.body = JSON.stringify(body)
  }

  // Create a mock NextRequest-like object
  const mockRequest = {
    url,
    method: 'POST',
    headers: new Headers(init.headers),
    body: init.body,
    nextUrl: {
      pathname: '/api/test',
      searchParams: new URLSearchParams(),
    },
    async json() {
      return body ? JSON.parse(init.body as string) : {}
    },
  }

  return mockRequest
}

/**
 * Create a mock user object
 */
export function createMockUser(overrides?: Partial<{
  id: string
  email: string
  isPremium: boolean
}>) {
  return {
    id: overrides?.id || 'test-user-id',
    email: overrides?.email || 'test@example.com',
    isPremium: overrides?.isPremium || false,
  }
}

/**
 * Wait for async operations
 */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Mock Supabase client
 */
export function createMockSupabaseClient() {
  return {
    auth: {
      getUser: jest.fn(),
      getSession: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
      maybeSingle: jest.fn(),
    })),
    rpc: jest.fn(),
  }
}

/**
 * Mock OpenAI client
 */
export function createMockOpenAIClient() {
  return {
    chat: {
      completions: {
        create: jest.fn(),
      },
    },
  }
}

/**
 * Mock Redis client
 */
export function createMockRedisClient() {
  return {
    get: jest.fn(),
    set: jest.fn(),
    setex: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
  }
}

