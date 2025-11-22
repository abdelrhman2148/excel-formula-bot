import { createClient } from './server'
import { invalidateProfileCache } from '@/lib/cache/profile-cache'

export interface Profile {
  id: string
  email: string
  is_premium: boolean
  usage_count: number
  last_reset: string
  stripe_customer_id: string | null
  version?: number
}

import { getCachedProfile, cacheProfile } from '@/lib/cache/profile-cache'

export async function getUserProfile(userId: string): Promise<Profile | null> {
  // Try cache first
  const cached = await getCachedProfile(userId)
  if (cached) {
    return cached
  }

  // Fetch from database
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error || !data) {
    return null
  }

  const profile = data as Profile

  // Cache the profile (non-blocking)
  cacheProfile(userId, profile).catch(() => {
    // Ignore cache errors
  })

  return profile
}

/**
 * Check and reset usage if 24 hours have passed
 * Uses UTC for consistent timezone handling
 */
export async function checkAndResetUsage(userId: string): Promise<void> {
  const supabase = await createClient()
  const profile = await getUserProfile(userId)

  if (!profile) return

  // Use UTC dates for consistent comparison
  const lastReset = new Date(profile.last_reset)
  const now = new Date()
  
  // Calculate hours since reset in UTC
  const lastResetUTC = new Date(
    Date.UTC(
      lastReset.getUTCFullYear(),
      lastReset.getUTCMonth(),
      lastReset.getUTCDate(),
      lastReset.getUTCHours(),
      lastReset.getUTCMinutes()
    )
  )
  
  const nowUTC = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      now.getUTCHours(),
      now.getUTCMinutes()
    )
  )
  
  const hoursSinceReset = (nowUTC.getTime() - lastResetUTC.getTime()) / (1000 * 60 * 60)

  if (hoursSinceReset >= 24) {
    const currentVersion = (profile?.version ?? 0) as number
    const { error } = await supabase
      .from('profiles')
      .update({
        usage_count: 0,
        last_reset: nowUTC.toISOString(),
        version: currentVersion + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .eq('version', currentVersion) // Optimistic locking

    if (error) {
      // If version mismatch, retry once
      const retryProfile = await getUserProfile(userId)
      if (retryProfile) {
        const retryVersion = (retryProfile?.version ?? 0) as number
        await supabase
          .from('profiles')
          .update({
            usage_count: 0,
            last_reset: nowUTC.toISOString(),
            version: retryVersion + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)
          .eq('version', retryVersion)
      }
    }
    
    // Invalidate cache after update
    invalidateProfileCache(userId).catch(() => {
      // Ignore cache errors
    })
  }
}

/**
 * Increment usage count atomically
 * Uses database-level increment to prevent race conditions
 */
export async function incrementUsage(userId: string): Promise<void> {
  const supabase = await createClient()
  
  // Use RPC function which executes atomically at database level
  const { error } = await supabase.rpc('increment_usage', { user_id: userId })
  
  // Invalidate cache after successful increment
  if (!error) {
    invalidateProfileCache(userId).catch(() => {
      // Ignore cache errors
    })
  } else {
    // Fallback: Use atomic update with version check
    const profile = await getUserProfile(userId)
    if (!profile) {
      throw new Error('Profile not found')
    }

    const currentVersion = (profile?.version ?? 0) as number
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        usage_count: profile.usage_count + 1,
        version: currentVersion + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .eq('version', currentVersion) // Optimistic locking

    if (updateError) {
      // Version mismatch - retry once
      const retryProfile = await getUserProfile(userId)
      if (retryProfile) {
        const retryVersion = (retryProfile?.version ?? 0) as number
        await supabase
          .from('profiles')
          .update({
            usage_count: retryProfile.usage_count + 1,
            version: retryVersion + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)
          .eq('version', retryVersion)
      }
    }
    
    // Invalidate cache after update
    invalidateProfileCache(userId).catch(() => {
      // Ignore cache errors
    })
  }
}

/**
 * Update premium status with optimistic locking
 */
export async function updatePremiumStatus(
  userId: string,
  customerId: string
): Promise<void> {
  const supabase = await createClient()
  const profile = await getUserProfile(userId)
  
  if (!profile) {
    throw new Error('Profile not found')
  }

  const currentVersion = (profile as any).version || 0
  const { error } = await supabase
    .from('profiles')
    .update({
      is_premium: true,
      stripe_customer_id: customerId,
      version: currentVersion + 1,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .eq('version', currentVersion) // Optimistic locking

  if (error) {
    // Retry once on version mismatch
    const retryProfile = await getUserProfile(userId)
    if (retryProfile) {
      const retryVersion = (retryProfile as any).version || 0
      await supabase
        .from('profiles')
        .update({
          is_premium: true,
          stripe_customer_id: customerId,
          version: retryVersion + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .eq('version', retryVersion)
    } else {
      throw new Error('Failed to update premium status: profile not found on retry')
    }
  }
  
  // Invalidate cache after update
  invalidateProfileCache(userId).catch(() => {
    // Ignore cache errors
  })
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

