import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { updatePremiumStatus } from '@/lib/supabase/db'
import {
  isWebhookProcessed,
  markWebhookProcessed,
  markWebhookFailed,
} from '@/lib/db/webhook-events'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json(
      { error: 'No signature' },
      { status: 400 }
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    )
  }

  // Check idempotency - prevent processing the same event twice
  const eventId = event.id
  const alreadyProcessed = await isWebhookProcessed(eventId)

  if (alreadyProcessed) {
    console.log(`Webhook event ${eventId} already processed, skipping`)
    return NextResponse.json({ received: true, message: 'Already processed' })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    
    const userId = session.metadata?.userId
    
    if (!userId) {
      const errorMsg = 'No userId in session metadata'
      console.error(errorMsg)
      await markWebhookFailed(eventId, event.type, errorMsg, {
        session_id: session.id,
      })
      return NextResponse.json(
        { error: errorMsg },
        { status: 400 }
      )
    }

    const customerId = session.customer as string

    try {
      await updatePremiumStatus(userId, customerId)
      console.log(`Premium status updated for user ${userId}`)
      
      // Mark as processed after successful update
      await markWebhookProcessed(eventId, event.type, {
        session_id: session.id,
        user_id: userId,
        customer_id: customerId,
      })
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      console.error('Failed to update premium status:', error)
      
      // Mark as failed
      await markWebhookFailed(eventId, event.type, errorMsg, {
        session_id: session.id,
        user_id: userId,
      })
      
      return NextResponse.json(
        { error: 'Failed to update premium status' },
        { status: 500 }
      )
    }
  } else {
    // For other event types, just mark as processed
    await markWebhookProcessed(eventId, event.type, {
      event_type: event.type,
    })
  }

  return NextResponse.json({ received: true })
}

