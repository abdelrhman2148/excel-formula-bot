/**
 * Business metrics collection
 * Tracks key performance indicators
 */

import { getAggregateUsageStats } from '@/lib/supabase/usage'
import { createClient } from '@/lib/supabase/server'

export interface BusinessMetrics {
  // User Metrics
  totalUsers: number
  activeUsers: number // Users who generated formula in last 30 days
  premiumUsers: number
  
  // Formula Metrics
  totalFormulasGenerated: number
  formulasLast30Days: number
  averageFormulasPerUser: number
  
  // Conversion Metrics
  conversionRate: number // Guest → Signup
  premiumConversionRate: number // Signup → Premium
  revenue: number
  
  // Engagement Metrics
  formulasByPlatform: Record<string, number>
  formulasByComplexity: Record<string, number>
  
  // Performance Metrics
  cacheHitRate: number
  averageResponseTime: number
}

/**
 * Get current business metrics
 */
export async function getBusinessMetrics(): Promise<BusinessMetrics> {
  const supabase = await createClient()

  // Get user counts
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })

  const { count: premiumUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('is_premium', true)

  // Get usage stats for last 30 days
  const usageStats = await getAggregateUsageStats(30)

  // Calculate active users (users who generated formula in last 30 days)
  const { data: activeUsersData } = await supabase
    .from('usage_history')
    .select('user_id')
    .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())

  const activeUsers = new Set(activeUsersData?.map((u) => u.user_id) || []).size

  // Calculate conversion rates (simplified - would need more tracking)
  const conversionRate = totalUsers && totalUsers > 0 
    ? (activeUsers / totalUsers) * 100 
    : 0

  const premiumConversionRate = totalUsers && totalUsers > 0
    ? (premiumUsers || 0) / totalUsers * 100
    : 0

  // Calculate revenue (from premium users)
  const revenue = (premiumUsers || 0) * 19 // $19 per premium user

  // Calculate average formulas per user
  const averageFormulasPerUser = activeUsers > 0
    ? usageStats.totalFormulas / activeUsers
    : 0

  return {
    totalUsers: totalUsers || 0,
    activeUsers,
    premiumUsers: premiumUsers || 0,
    totalFormulasGenerated: usageStats.totalFormulas,
    formulasLast30Days: usageStats.totalFormulas,
    averageFormulasPerUser,
    conversionRate,
    premiumConversionRate,
    revenue,
    formulasByPlatform: usageStats.formulasByPlatform,
    formulasByComplexity: usageStats.formulasByComplexity,
    cacheHitRate: 0, // Would need to track this separately
    averageResponseTime: 0, // Would need to track this separately
  }
}

/**
 * Track cache hit/miss
 */
let cacheHits = 0
let cacheMisses = 0

export function recordCacheHit(): void {
  cacheHits++
}

export function recordCacheMiss(): void {
  cacheMisses++
}

export function getCacheHitRate(): number {
  const total = cacheHits + cacheMisses
  return total > 0 ? (cacheHits / total) * 100 : 0
}

/**
 * Reset cache metrics (for testing)
 */
export function resetCacheMetrics(): void {
  cacheHits = 0
  cacheMisses = 0
}


