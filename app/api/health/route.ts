import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

/**
 * Health check endpoint
 * Returns 200 if all systems are operational, 503 if any service is down
 */
export async function GET() {
  const checks: Record<string, { status: 'healthy' | 'unhealthy'; message?: string }> = {}
  let overallHealthy = true

  // Check OpenAI API key
  try {
    if (!process.env.OPENAI_API_KEY) {
      checks.openai = {
        status: 'unhealthy',
        message: 'OPENAI_API_KEY not configured',
      }
      overallHealthy = false
    } else {
      // Try to create OpenAI client (doesn't make actual API call)
      new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      checks.openai = { status: 'healthy' }
    }
  } catch (error) {
    checks.openai = {
      status: 'unhealthy',
      message: 'Failed to initialize OpenAI client',
    }
    overallHealthy = false
  }

  // Check Supabase connection
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      checks.supabase = {
        status: 'unhealthy',
        message: 'Supabase credentials not configured',
      }
      overallHealthy = false
    } else {
      const supabase = await createClient()
      // Simple query to check connection
      const { error } = await supabase.from('profiles').select('id').limit(1)
      
      if (error && error.code !== 'PGRST116') {
        // PGRST116 is "no rows returned" which is fine for health check
        checks.supabase = {
          status: 'unhealthy',
          message: `Database connection failed: ${error.message}`,
        }
        overallHealthy = false
      } else {
        checks.supabase = { status: 'healthy' }
      }
    }
  } catch (error) {
    checks.supabase = {
      status: 'unhealthy',
      message: error instanceof Error ? error.message : 'Unknown error',
    }
    overallHealthy = false
  }

  // Check Upstash Redis (optional)
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    checks.redis = { status: 'healthy' }
  } else {
    checks.redis = {
      status: 'unhealthy',
      message: 'Redis not configured (optional)',
    }
    // Don't fail health check if Redis is missing
  }

  const statusCode = overallHealthy ? 200 : 503

  return NextResponse.json(
    {
      status: overallHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      checks,
    },
    { status: statusCode }
  )
}


