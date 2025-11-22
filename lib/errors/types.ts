/**
 * Error types and classification
 */

export enum ErrorType {
  // User errors (4xx)
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  PAYMENT_REQUIRED = 'PAYMENT_REQUIRED',

  // System errors (5xx)
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface AppError extends Error {
  type: ErrorType
  severity: ErrorSeverity
  statusCode: number
  isUserError: boolean
  context?: Record<string, unknown>
  requestId?: string
}

/**
 * Base error class
 */
export class BaseAppError extends Error implements AppError {
  type: ErrorType
  severity: ErrorSeverity
  statusCode: number
  isUserError: boolean
  context?: Record<string, unknown>
  requestId?: string

  constructor(
    message: string,
    type: ErrorType,
    severity: ErrorSeverity,
    statusCode: number,
    isUserError: boolean,
    context?: Record<string, unknown>
  ) {
    super(message)
    this.name = this.constructor.name
    this.type = type
    this.severity = severity
    this.statusCode = statusCode
    this.isUserError = isUserError
    this.context = context

    // Maintains proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor)
    }
  }
}

/**
 * User-facing errors (4xx)
 */
export class ValidationError extends BaseAppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, ErrorType.VALIDATION_ERROR, ErrorSeverity.LOW, 400, true, context)
  }
}

export class AuthenticationError extends BaseAppError {
  constructor(message: string = 'Authentication required', context?: Record<string, unknown>) {
    super(message, ErrorType.AUTHENTICATION_ERROR, ErrorSeverity.MEDIUM, 401, true, context)
  }
}

export class AuthorizationError extends BaseAppError {
  constructor(message: string = 'Insufficient permissions', context?: Record<string, unknown>) {
    super(message, ErrorType.AUTHORIZATION_ERROR, ErrorSeverity.MEDIUM, 403, true, context)
  }
}

export class NotFoundError extends BaseAppError {
  constructor(resource: string, context?: Record<string, unknown>) {
    super(`${resource} not found`, ErrorType.NOT_FOUND, ErrorSeverity.LOW, 404, true, context)
  }
}

export class RateLimitError extends BaseAppError {
  constructor(message: string = 'Rate limit exceeded', context?: Record<string, unknown>) {
    super(message, ErrorType.RATE_LIMIT_EXCEEDED, ErrorSeverity.MEDIUM, 429, true, context)
  }
}

export class PaymentRequiredError extends BaseAppError {
  constructor(message: string = 'Payment required', context?: Record<string, unknown>) {
    super(message, ErrorType.PAYMENT_REQUIRED, ErrorSeverity.MEDIUM, 402, true, context)
  }
}

/**
 * System errors (5xx)
 */
export class InternalError extends BaseAppError {
  constructor(message: string = 'Internal server error', context?: Record<string, unknown>) {
    super(message, ErrorType.INTERNAL_ERROR, ErrorSeverity.HIGH, 500, false, context)
  }
}

export class ExternalServiceError extends BaseAppError {
  constructor(
    service: string,
    message: string = 'External service error',
    context?: Record<string, unknown>
  ) {
    super(
      `${service}: ${message}`,
      ErrorType.EXTERNAL_SERVICE_ERROR,
      ErrorSeverity.HIGH,
      502,
      false,
      { service, ...context }
    )
  }
}

export class DatabaseError extends BaseAppError {
  constructor(message: string = 'Database error', context?: Record<string, unknown>) {
    super(message, ErrorType.DATABASE_ERROR, ErrorSeverity.HIGH, 500, false, context)
  }
}

export class TimeoutError extends BaseAppError {
  constructor(service: string, timeout: number, context?: Record<string, unknown>) {
    super(
      `${service} request timed out after ${timeout}ms`,
      ErrorType.TIMEOUT_ERROR,
      ErrorSeverity.MEDIUM,
      504,
      false,
      { service, timeout, ...context }
    )
  }
}


