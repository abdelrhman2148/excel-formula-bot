import pino from 'pino'

/**
 * Logger configuration
 * Uses Pino for fast, structured logging
 */
const logger = pino({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  transport:
    process.env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss Z',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
  base: {
    env: process.env.NODE_ENV,
  },
})

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogContext {
  requestId?: string
  userId?: string
  ip?: string
  path?: string
  method?: string
  [key: string]: unknown
}

/**
 * Create a child logger with context
 */
export function createLogger(context: LogContext = {}) {
  return logger.child(context)
}

/**
 * Default logger instance
 */
export const log = createLogger()

/**
 * Helper functions for common logging patterns
 */
export const loggerHelpers = {
  /**
   * Log API request
   */
  logRequest: (requestId: string, method: string, path: string, ip: string) => {
    log.info({ requestId, method, path, ip }, 'Incoming request')
  },

  /**
   * Log API response
   */
  logResponse: (
    requestId: string,
    method: string,
    path: string,
    statusCode: number,
    duration: number
  ) => {
    const level = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info'
    log[level]({ requestId, method, path, statusCode, duration }, 'Request completed')
  },

  /**
   * Log error with context
   */
  logError: (error: Error, context: LogContext = {}) => {
    log.error(
      {
        ...context,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
      },
      'Error occurred'
    )
  },

  /**
   * Log database operation
   */
  logDatabase: (operation: string, table: string, context: LogContext = {}) => {
    log.debug({ ...context, operation, table }, 'Database operation')
  },

  /**
   * Log external API call
   */
  logExternalAPI: (service: string, endpoint: string, duration: number, success: boolean) => {
    const level = success ? 'info' : 'error'
    log[level]({ service, endpoint, duration, success }, 'External API call')
  },
}

export default logger


