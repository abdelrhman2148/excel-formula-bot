import '@testing-library/jest-dom'
import { jest } from '@jest/globals'

// Polyfill for Web APIs in Node.js environment
import { TextEncoder, TextDecoder } from 'util'
global.TextEncoder = TextEncoder
global.TextDecoder = TextDecoder as typeof global.TextDecoder

// Install undici for Request/Response support (Next.js uses this)
// This needs to be done before any Next.js imports
if (typeof globalThis.Request === 'undefined') {
  // Use a simple polyfill - Next.js will provide the real one
  // We just need to define it so the module can load
  globalThis.Request = class {
    constructor(public url: string, public init?: RequestInit) {}
  } as typeof Request
  globalThis.Response = class {
    constructor(public body?: BodyInit | null, public init?: ResponseInit) {}
  } as typeof Response
  globalThis.Headers = class {
    constructor(public init?: HeadersInit) {}
    get() { return null }
    set() {}
  } as unknown as typeof Headers
}

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      pathname: '/',
      query: {},
      asPath: '/',
    }
  },
  usePathname() {
    return '/'
  },
  useSearchParams() {
    return new URLSearchParams()
  },
}))

// Mock environment variables
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key'
process.env.OPENAI_API_KEY = 'test-openai-key'
process.env.UPSTASH_REDIS_REST_URL = 'https://test.upstash.io'
process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'

// Suppress console errors in tests (optional)
// global.console = {
//   ...console,
//   error: jest.fn(),
//   warn: jest.fn(),
// }

