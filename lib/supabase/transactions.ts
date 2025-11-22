import { createClient } from './server'
import { DatabaseError } from '@/lib/errors/types'
import { log } from '@/lib/logger'

/**
 * Execute a database transaction
 * Supabase doesn't have explicit transactions, but we can use RPC functions
 * or implement optimistic locking
 */
export async function executeTransaction<T>(
  operations: (supabase: Awaited<ReturnType<typeof createClient>>) => Promise<T>
): Promise<T> {
  const supabase = await createClient()
  
  try {
    return await operations(supabase)
  } catch (error) {
    log.error({ error }, 'Transaction failed')
    throw new DatabaseError('Transaction failed', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

/**
 * Atomic increment with optimistic locking
 * Uses version field to prevent race conditions
 */
export async function atomicIncrement(
  table: string,
  id: string,
  field: string,
  increment: number = 1
): Promise<number> {
  const supabase = await createClient()
  
  // Use RPC function if available, otherwise use atomic update
  const { data, error } = await supabase.rpc('atomic_increment', {
    table_name: table,
    row_id: id,
    field_name: field,
    increment_value: increment,
  })

  if (error) {
    // Fallback to direct update with version check
    const { data: current } = await supabase
      .from(table)
      .select(`${field}, version`)
      .eq('id', id)
      .single()

    if (!current) {
      throw new DatabaseError(`Row not found: ${id}`)
    }

    const currentRecord = current as unknown as Record<string, unknown>
    const fieldValue = currentRecord[field]
    const newValue = (typeof fieldValue === 'number' ? fieldValue : 0) + increment
    const currentVersion = (typeof currentRecord.version === 'number' ? currentRecord.version : 0)

    const { error: updateError } = await supabase
      .from(table)
      .update({
        [field]: newValue,
        version: currentVersion + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('version', currentVersion) // Optimistic lock

    if (updateError) {
      // Version mismatch - retry once
      return atomicIncrement(table, id, field, increment)
    }

    return newValue
  }

  return data || 0
}

