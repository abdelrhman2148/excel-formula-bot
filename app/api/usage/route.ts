import { NextResponse, NextRequest } from 'next/server'
import { getCurrentUser, getUserProfile, checkAndResetUsage } from '@/lib/supabase/db'
import { apiRatelimit } from '@/lib/ratelimit/api-routes'
import { extractClientIP } from '@/lib/security/ip-extraction'

export async function GET(req: NextRequest) {
  try {
    // Rate limiting
    const ip = extractClientIP(req)
    const { success } = await apiRatelimit.limit(ip)
    
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    await checkAndResetUsage(user.id)
    const profile = await getUserProfile(user.id)

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({
      count: profile.usage_count,
      limit: profile.is_premium ? Infinity : 5,
      isPremium: profile.is_premium,
    })
  } catch (error) {
    console.error('Usage API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch usage' },
      { status: 500 }
    )
  }
}
