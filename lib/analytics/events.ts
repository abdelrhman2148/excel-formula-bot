/**
 * Analytics event tracking
 * Tracks user actions and business events
 */

export enum AnalyticsEvent {
  // User Actions
  FORMULA_GENERATED = 'formula_generated',
  FORMULA_COPIED = 'formula_copied',
  USER_SIGNED_UP = 'user_signed_up',
  USER_LOGGED_IN = 'user_logged_in',
  USER_LOGGED_OUT = 'user_logged_out',
  
  // Conversion Events
  UPGRADE_CLICKED = 'upgrade_clicked',
  CHECKOUT_STARTED = 'checkout_started',
  PAYMENT_COMPLETED = 'payment_completed',
  
  // Engagement
  PAGE_VIEWED = 'page_viewed',
  SEO_PAGE_VIEWED = 'seo_page_viewed',
}

export interface EventProperties {
  [key: string]: string | number | boolean | null | undefined
}

/**
 * Track an analytics event
 * In production, this would send to your analytics service
 */
export function trackEvent(
  event: AnalyticsEvent,
  properties?: EventProperties
): void {
  // In development, log to console
  if (process.env.NODE_ENV === 'development') {
    console.log('[Analytics]', event, properties)
  }

  // In production, send to analytics service
  // Example: sendToAnalytics(event, properties)
}

/**
 * Track page view
 */
export function trackPageView(path: string, properties?: EventProperties): void {
  trackEvent(AnalyticsEvent.PAGE_VIEWED, {
    path,
    ...properties,
  })
}

/**
 * Track formula generation
 */
export function trackFormulaGenerated(
  platform: string,
  complexity: string,
  cached: boolean,
  properties?: EventProperties
): void {
  trackEvent(AnalyticsEvent.FORMULA_GENERATED, {
    platform,
    complexity,
    cached: String(cached),
    ...properties,
  })
}

/**
 * Track conversion events
 */
export function trackUpgradeClick(userId?: string): void {
  trackEvent(AnalyticsEvent.UPGRADE_CLICKED, {
    userId,
    timestamp: new Date().toISOString(),
  })
}

export function trackCheckoutStarted(userId: string): void {
  trackEvent(AnalyticsEvent.CHECKOUT_STARTED, {
    userId,
    timestamp: new Date().toISOString(),
  })
}

export function trackPaymentCompleted(userId: string, amount: number): void {
  trackEvent(AnalyticsEvent.PAYMENT_COMPLETED, {
    userId,
    amount,
    timestamp: new Date().toISOString(),
  })
}

