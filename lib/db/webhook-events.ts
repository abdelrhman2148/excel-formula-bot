import { createClient } from '@/lib/supabase/server'

export interface WebhookEvent {
  id: string
  event_type: string
  event_id: string
  processed: boolean
  processed_at: string | null
  error: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

/**
 * Check if webhook event has already been processed (idempotency)
 */
export async function isWebhookProcessed(eventId: string): Promise<boolean> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('webhook_events')
    .select('processed')
    .eq('event_id', eventId)
    .single()

  if (error || !data) {
    return false
  }

  return data.processed === true
}

/**
 * Mark webhook event as processed
 */
export async function markWebhookProcessed(
  eventId: string,
  eventType: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const supabase = await createClient()
  
  // First, try to insert (in case it doesn't exist)
  const { error: insertError } = await supabase
    .from('webhook_events')
    .insert({
      event_id: eventId,
      event_type: eventType,
      processed: true,
      processed_at: new Date().toISOString(),
      metadata: metadata || null,
    })
    .select()
    .single()

  // If insert fails (duplicate), update instead
  if (insertError) {
    const { error: updateError } = await supabase
      .from('webhook_events')
      .update({
        processed: true,
        processed_at: new Date().toISOString(),
        error: null,
      })
      .eq('event_id', eventId)

    if (updateError) {
      console.error('Failed to mark webhook as processed:', updateError)
      throw updateError
    }
  }
}

/**
 * Mark webhook event as failed
 */
export async function markWebhookFailed(
  eventId: string,
  eventType: string,
  error: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const supabase = await createClient()
  
  const { error: dbError } = await supabase
    .from('webhook_events')
    .upsert({
      event_id: eventId,
      event_type: eventType,
      processed: false,
      error: error,
      metadata: metadata || null,
    })

  if (dbError) {
    console.error('Failed to mark webhook as failed:', dbError)
  }
}

