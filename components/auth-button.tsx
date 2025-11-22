'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { User as SupabaseUser } from '@supabase/supabase-js'
import { LogOut, User } from 'lucide-react'
import { toast } from 'sonner'

export function AuthButton() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogin = async () => {
    try {
      const response = await fetch('/api/auth/login?provider=google')
      const data = await response.json()
      
      if (data.url) {
        window.location.href = data.url
      } else {
        toast.error('Failed to initiate login')
      }
    } catch {
      toast.error('An error occurred during login')
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
      toast.success('Logged out successfully')
    } catch {
      toast.error('Failed to logout')
    }
  }

  if (loading) {
    return <div className="w-24 h-10" />
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-600 dark:text-slate-400">
          {user.email}
        </span>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    )
  }

  return (
    <Button onClick={handleLogin}>
      <User className="h-4 w-4 mr-2" />
      Sign in with Google
    </Button>
  )
}

