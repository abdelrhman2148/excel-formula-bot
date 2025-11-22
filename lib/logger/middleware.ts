import { NextRequest, NextResponse } from 'next/server'
import { createLogger, loggerHelpers } from './index'
import { randomUUID } from 'crypto'

/**
 * Generate or extract request ID
 */
function getRequestId(req: NextRequest): string {
  // Check if request ID already exists in headers
  const existingId = req.headers.get('x-request-id')
  if (existingId) {
    return existingId
  }

  // Generate new request ID using crypto (built-in, no dependency)
  return randomUUID()
}

/**
 * Request logging middleware
 * Adds request ID and logs all requests/responses
 */
export async function requestLogger(
  req: NextRequest,
  handler: (req: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const requestId = getRequestId(req)
  const startTime = Date.now()
  const method = req.method
  const path = req.nextUrl.pathname
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'

  // Create logger with request context
  const log = createLogger({
    requestId,
    method,
    path,
    ip,
  })

  // Log incoming request
  loggerHelpers.logRequest(requestId, method, path, ip)

  try {
    // Add request ID to headers for downstream use
    req.headers.set('x-request-id', requestId)

    // Execute handler
    const response = await handler(req)

    // Calculate duration
    const duration = Date.now() - startTime

    // Log response
    loggerHelpers.logResponse(requestId, method, path, response.status, duration)

    // Add request ID to response headers
    response.headers.set('x-request-id', requestId)

    return response
  } catch (error) {
    const duration = Date.now() - startTime

    // Log error
    loggerHelpers.logError(error instanceof Error ? error : new Error(String(error)), {
      requestId,
      method,
      path,
      duration,
    })

    // Return error response
    return NextResponse.json(
      {
        error: 'Internal server error',
        requestId, // Include request ID for debugging
      },
      { status: 500 }
    )
  }
}

