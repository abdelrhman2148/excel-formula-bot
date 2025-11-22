import { get, set, del } from './redis'
import { Profile } from '@/lib/supabase/db'

/**
 * Cache prefix for user profiles
 */
const PROFILE_CACHE_PREFIX = 'profile'

/**
 * Cache TTL for profiles (5 minutes - short because they change frequently)
 */
const PROFILE_CACHE_TTL = 5 * 60

/**
 * Get cached profile
 */
export async function getCachedProfile(userId: string): Promise<Profile | null> {
  return await get<Profile>(PROFILE_CACHE_PREFIX, userId)
}

/**
 * Cache profile
 */
export async function cacheProfile(userId: string, profile: Profile): Promise<void> {
  await set(PROFILE_CACHE_PREFIX, userId, profile, { ttl: PROFILE_CACHE_TTL })
}

/**
 * Invalidate profile cache
 * Call this whenever profile is updated
 */
export async function invalidateProfileCache(userId: string): Promise<void> {
  await del(PROFILE_CACHE_PREFIX, userId)
}


