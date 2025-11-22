import { NextResponse } from 'next/server'
import { validateEnv } from '@/lib/config/env'

/**
 * Readiness check endpoint
 * Returns 200 if app is ready to serve traffic, 503 if not
 * Used by load balancers and orchestration systems
 */
export async function GET() {
  const envCheck = validateEnv()

  // App is ready if core environment variables are set
  const isReady = envCheck.valid

  if (!isReady) {
    return NextResponse.json(
      {
        status: 'not ready',
        reason: 'Missing required environment variables',
        missing: envCheck.missing,
      },
      { status: 503 }
    )
  }

  return NextResponse.json({
    status: 'ready',
    timestamp: new Date().toISOString(),
  })
}


