import { createClient } from './server'
import { DatabaseError } from '@/lib/errors/types'
import { log } from '@/lib/logger'

export interface UsageHistoryEntry {
  id: string
  user_id: string
  formula_input: string | null
  platform: string | null
  complexity: string | null
  created_at: string
}

export interface UsageStats {
  totalFormulas: number
  formulasByPlatform: Record<string, number>
  formulasByComplexity: Record<string, number>
  formulasByDay: Array<{ date: string; count: number }>
}

/**
 * Record formula usage in history
 */
export async function recordUsage(
  userId: string,
  formulaInput: string,
  platform: 'excel' | 'google-sheets',
  complexity: 'Basic' | 'Intermediate' | 'Advanced'
): Promise<void> {
  const supabase = await createClient()
  
  // Truncate input if too long (for storage efficiency)
  const truncatedInput = formulaInput.length > 500 
    ? formulaInput.substring(0, 500) + '...'
    : formulaInput

  const { error } = await supabase.rpc('record_usage', {
    p_user_id: userId,
    p_formula_input: truncatedInput,
    p_platform: platform,
    p_complexity: complexity,
  })

  if (error) {
    log.error({ error, userId, platform, complexity }, 'Failed to record usage')
    // Don't throw - usage recording is non-critical
  }
}

/**
 * Get usage history for a user
 */
export async function getUserUsageHistory(
  userId: string,
  limit: number = 50
): Promise<UsageHistoryEntry[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('usage_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    throw new DatabaseError('Failed to fetch usage history', { userId, error: error.message })
  }

  return (data || []) as UsageHistoryEntry[]
}

/**
 * Get usage statistics for a user
 */
export async function getUserUsageStats(
  userId: string,
  days: number = 30
): Promise<UsageStats> {
  const supabase = await createClient()
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)

  // Get total count
  const { count: totalCount, error: countError } = await supabase
    .from('usage_history')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', cutoffDate.toISOString())

  if (countError) {
    throw new DatabaseError('Failed to fetch usage stats', { userId, error: countError.message })
  }

  // Get by platform
  const { data: platformData, error: platformError } = await supabase
    .from('usage_history')
    .select('platform')
    .eq('user_id', userId)
    .gte('created_at', cutoffDate.toISOString())

  if (platformError) {
    throw new DatabaseError('Failed to fetch platform stats', { userId, error: platformError.message })
  }

  const formulasByPlatform: Record<string, number> = {}
  platformData?.forEach((entry) => {
    const platform = entry.platform || 'unknown'
    formulasByPlatform[platform] = (formulasByPlatform[platform] || 0) + 1
  })

  // Get by complexity
  const { data: complexityData, error: complexityError } = await supabase
    .from('usage_history')
    .select('complexity')
    .eq('user_id', userId)
    .gte('created_at', cutoffDate.toISOString())

  if (complexityError) {
    throw new DatabaseError('Failed to fetch complexity stats', { userId, error: complexityError.message })
  }

  const formulasByComplexity: Record<string, number> = {}
  complexityData?.forEach((entry) => {
    const complexity = entry.complexity || 'unknown'
    formulasByComplexity[complexity] = (formulasByComplexity[complexity] || 0) + 1
  })

  // Get by day
  const { data: dailyData, error: dailyError } = await supabase
    .from('usage_history')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', cutoffDate.toISOString())
    .order('created_at', { ascending: true })

  if (dailyError) {
    throw new DatabaseError('Failed to fetch daily stats', { userId, error: dailyError.message })
  }

  const formulasByDay: Record<string, number> = {}
  dailyData?.forEach((entry) => {
    const date = new Date(entry.created_at).toISOString().split('T')[0]
    formulasByDay[date] = (formulasByDay[date] || 0) + 1
  })

  return {
    totalFormulas: totalCount || 0,
    formulasByPlatform,
    formulasByComplexity,
    formulasByDay: Object.entries(formulasByDay).map(([date, count]) => ({ date, count })),
  }
}

/**
 * Get aggregate usage statistics (admin function)
 */
export async function getAggregateUsageStats(days: number = 30): Promise<{
  totalFormulas: number
  uniqueUsers: number
  formulasByPlatform: Record<string, number>
  formulasByComplexity: Record<string, number>
}> {
  const supabase = await createClient()
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)

  // Get total count
  const { count: totalCount, error: countError } = await supabase
    .from('usage_history')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', cutoffDate.toISOString())

  if (countError) {
    throw new DatabaseError('Failed to fetch aggregate stats', { error: countError.message })
  }

  // Get unique users
  const { data: usersData, error: usersError } = await supabase
    .from('usage_history')
    .select('user_id')
    .gte('created_at', cutoffDate.toISOString())

  if (usersError) {
    throw new DatabaseError('Failed to fetch user stats', { error: usersError.message })
  }

  const uniqueUsers = new Set(usersData?.map((u) => u.user_id) || []).size

  // Get by platform
  const { data: platformData } = await supabase
    .from('usage_history')
    .select('platform')
    .gte('created_at', cutoffDate.toISOString())

  const formulasByPlatform: Record<string, number> = {}
  platformData?.forEach((entry) => {
    const platform = entry.platform || 'unknown'
    formulasByPlatform[platform] = (formulasByPlatform[platform] || 0) + 1
  })

  // Get by complexity
  const { data: complexityData } = await supabase
    .from('usage_history')
    .select('complexity')
    .gte('created_at', cutoffDate.toISOString())

  const formulasByComplexity: Record<string, number> = {}
  complexityData?.forEach((entry) => {
    const complexity = entry.complexity || 'unknown'
    formulasByComplexity[complexity] = (formulasByComplexity[complexity] || 0) + 1
  })

  return {
    totalFormulas: totalCount || 0,
    uniqueUsers,
    formulasByPlatform,
    formulasByComplexity,
  }
}


