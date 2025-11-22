import { NextResponse } from 'next/server'
import { AppError, BaseAppError, InternalError } from './types'
import { loggerHelpers } from '../logger'
import * as Sentry from '@sentry/nextjs'

/**
 * Convert any error to AppError
 */
export function normalizeError(error: unknown): AppError {
  if (error instanceof BaseAppError) {
    return error
  }

  if (error instanceof Error) {
    return new InternalError(error.message, {
      originalError: error.name,
      stack: error.stack,
    })
  }

  return new InternalError('Unknown error occurred', {
    error: String(error),
  })
}

/**
 * Handle error and return appropriate response
 */
export function handleError(error: unknown, requestId?: string): NextResponse {
  const appError = normalizeError(error)
  appError.requestId = requestId

  // Log error
  loggerHelpers.logError(appError, {
    requestId,
    type: appError.type,
    severity: appError.severity,
    isUserError: appError.isUserError,
    ...appError.context,
  })

  // Send to Sentry for system errors
  if (!appError.isUserError) {
    Sentry.captureException(appError, {
      tags: {
        type: appError.type,
        severity: appError.severity,
      },
      extra: {
        requestId,
        ...appError.context,
      },
    })
  }

  // Return user-friendly error response
  const response: {
    error: string
    type?: string
    requestId?: string
    [key: string]: unknown
  } = {
    error: appError.message,
    requestId,
  }

  // Only include type and context in development
  if (process.env.NODE_ENV === 'development') {
    response.type = appError.type
    if (appError.context) {
      response.context = appError.context
    }
  }

  // Include additional context for user errors (e.g., validation details)
  if (appError.isUserError && appError.context) {
    Object.assign(response, appError.context)
  }

  return NextResponse.json(response, { status: appError.statusCode })
}

/**
 * Async error handler wrapper
 */
export function asyncHandler(
  handler: (req: Request) => Promise<NextResponse>
): (req: Request) => Promise<NextResponse> {
  return async (req: Request) => {
    try {
      return await handler(req)
    } catch (error) {
      const requestId = req.headers.get('x-request-id') || undefined
      return handleError(error, requestId)
    }
  }
}

