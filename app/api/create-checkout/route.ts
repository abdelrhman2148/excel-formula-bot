import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, getUserProfile } from '@/lib/supabase/db'
import { stripe } from '@/lib/stripe'
import { enforceRequestLimits, validateContentType } from '@/lib/security/request-limits'
import { checkoutRatelimit } from '@/lib/ratelimit/api-routes'

export async function POST(req: NextRequest) {
  try {
    // Enforce request size limits
    const sizeCheck = await enforceRequestLimits(req)
    if (sizeCheck) {
      return sizeCheck
    }

    // Validate content type
    const contentTypeCheck = validateContentType(req)
    if (contentTypeCheck) {
      return contentTypeCheck
    }

    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Rate limiting per user (3 checkouts per hour)
    const { success } = await checkoutRatelimit.limit(user.id)
    if (!success) {
      return NextResponse.json(
        { error: 'Too many checkout attempts. Please try again later.' },
        { status: 429 }
      )
    }

    const profile = await getUserProfile(user.id)
    
    if (profile?.is_premium) {
      return NextResponse.json(
        { error: 'User is already premium' },
        { status: 400 }
      )
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Excel Formula Bot - Lifetime Premium',
              description: 'Unlimited Excel and Google Sheets formulas forever',
            },
            unit_amount: 1900, // $19.00
          },
          quantity: 1,
        },
      ],
      customer_email: user.email || undefined,
      metadata: {
        userId: user.id,
      },
      success_url: `${baseUrl}?success=true`,
      cancel_url: `${baseUrl}?canceled=true`,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}

