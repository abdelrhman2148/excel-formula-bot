import { NextRequest, NextResponse } from 'next/server'

/**
 * Maximum request body size (10KB for JSON requests)
 */
const MAX_BODY_SIZE = 10 * 1024 // 10KB

/**
 * Middleware to enforce request size limits
 */
export async function enforceRequestLimits(
  req: NextRequest
): Promise<NextResponse | null> {
  const contentLength = req.headers.get('content-length')
  
  if (contentLength) {
    const size = parseInt(contentLength, 10)
    if (size > MAX_BODY_SIZE) {
      return NextResponse.json(
        {
          error: 'Request body too large',
          maxSize: MAX_BODY_SIZE,
          receivedSize: size,
        },
        { status: 413 }
      )
    }
  }

  return null
}

/**
 * Validate request content type
 */
export function validateContentType(req: NextRequest): NextResponse | null {
  const contentType = req.headers.get('content-type')
  
  // For POST requests, require JSON content type
  if (req.method === 'POST' && contentType && !contentType.includes('application/json')) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json' },
      { status: 415 }
    )
  }

  return null
}


