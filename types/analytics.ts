/**
 * Analytics-related type definitions
 */

/**
 * Analytics event type
 */
export type AnalyticsEventType =
  | 'formula_generated'
  | 'formula_copied'
  | 'user_signed_up'
  | 'upgrade_clicked'
  | 'checkout_started'
  | 'payment_completed'
  | 'page_viewed'

/**
 * Analytics event properties
 */
export interface AnalyticsEventProperties {
  userId?: string
  platform?: string
  complexity?: string
  cached?: string
  [key: string]: unknown
}

/**
 * Analytics event
 */
export interface AnalyticsEvent {
  type: AnalyticsEventType
  properties: AnalyticsEventProperties
  timestamp: number
}

/**
 * Business metrics
 */
export interface BusinessMetrics {
  totalUsers: number
  activeUsers: number
  premiumUsers: number
  totalFormulasGenerated: number
  formulasLast30Days: number
  averageFormulasPerUser: number
  conversionRate: number
  premiumConversionRate: number
  revenue: number
  formulasByPlatform: Record<string, number>
  formulasByComplexity: Record<string, number>
  cacheHitRate: number
  averageResponseTime: number
}

/**
 * Metric type
 */
export type MetricType =
  | 'formula_generated'
  | 'cache_hit'
  | 'cache_miss'
  | 'api_call'
  | 'error'

/**
 * Metric value
 */
export interface Metric {
  type: MetricType
  value: number
  timestamp: number
  tags?: Record<string, string>
}


