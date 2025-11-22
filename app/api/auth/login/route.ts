import { createClient } from '@/lib/supabase/server'
import { NextResponse, NextRequest } from 'next/server'
import { authRatelimit } from '@/lib/ratelimit/api-routes'
import { extractClientIP } from '@/lib/security/ip-extraction'

export async function POST(request: NextRequest) {
  // Rate limiting
  const ip = extractClientIP(request)
  const { success } = await authRatelimit.limit(ip)
  
  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    )
  }

  const { searchParams } = new URL(request.url)
  const provider = searchParams.get('provider') || 'google'

  // Validate provider
  if (provider !== 'google') {
    return NextResponse.json(
      { error: 'Invalid provider. Only Google OAuth is supported.' },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback`,
    },
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ url: data.url })
}

