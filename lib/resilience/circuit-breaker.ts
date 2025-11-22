/**
 * Circuit breaker pattern for external services
 * Prevents cascading failures by stopping requests when service is down
 */

export interface CircuitBreakerOptions {
  failureThreshold?: number // Number of failures before opening circuit
  resetTimeout?: number // Time before attempting to close circuit
  monitoringPeriod?: number // Time window for failure counting
}

const DEFAULT_OPTIONS: Required<CircuitBreakerOptions> = {
  failureThreshold: 5,
  resetTimeout: 60000, // 1 minute
  monitoringPeriod: 60000, // 1 minute
}

export enum CircuitState {
  CLOSED = 'CLOSED', // Normal operation
  OPEN = 'OPEN', // Circuit is open, failing fast
  HALF_OPEN = 'HALF_OPEN', // Testing if service recovered
}

interface FailureRecord {
  timestamp: number
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED
  private failures: FailureRecord[] = []
  private lastFailureTime: number = 0
  private options: Required<CircuitBreakerOptions>

  constructor(
    private serviceName: string,
    options: CircuitBreakerOptions = {}
  ) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
  }

  /**
   * Execute function with circuit breaker protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    // Check circuit state
    if (this.state === CircuitState.OPEN) {
      // Check if we should attempt to close
      if (Date.now() - this.lastFailureTime > this.options.resetTimeout) {
        this.state = CircuitState.HALF_OPEN
      } else {
        throw new Error(
          `Circuit breaker is OPEN for ${this.serviceName}. Service unavailable.`
        )
      }
    }

    try {
      // Execute function
      const result = await fn()

      // Success - reset failures if in HALF_OPEN
      if (this.state === CircuitState.HALF_OPEN) {
        this.state = CircuitState.CLOSED
        this.failures = []
      }

      return result
    } catch (error) {
      // Record failure
      this.recordFailure()

      // Check if we should open circuit
      if (this.shouldOpenCircuit()) {
        this.state = CircuitState.OPEN
        this.lastFailureTime = Date.now()
      } else if (this.state === CircuitState.HALF_OPEN) {
        // Failed in half-open, go back to open
        this.state = CircuitState.OPEN
        this.lastFailureTime = Date.now()
      }

      throw error
    }
  }

  /**
   * Record a failure
   */
  private recordFailure(): void {
    const now = Date.now()
    this.failures.push({ timestamp: now })
    this.lastFailureTime = now

    // Clean up old failures outside monitoring period
    this.failures = this.failures.filter(
      (f) => now - f.timestamp < this.options.monitoringPeriod
    )
  }

  /**
   * Check if circuit should be opened
   */
  private shouldOpenCircuit(): boolean {
    return this.failures.length >= this.options.failureThreshold
  }

  /**
   * Get current state
   */
  getState(): CircuitState {
    return this.state
  }

  /**
   * Get failure count
   */
  getFailureCount(): number {
    return this.failures.length
  }

  /**
   * Manually reset circuit breaker
   */
  reset(): void {
    this.state = CircuitState.CLOSED
    this.failures = []
    this.lastFailureTime = 0
  }
}

/**
 * Circuit breaker instances for different services
 */
export const circuitBreakers = {
  openai: new CircuitBreaker('OpenAI', {
    failureThreshold: 5,
    resetTimeout: 60000,
  }),
  supabase: new CircuitBreaker('Supabase', {
    failureThreshold: 5,
    resetTimeout: 30000,
  }),
}


