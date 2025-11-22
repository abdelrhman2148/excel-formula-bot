'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Copy, Loader2, Sparkles } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { AuthButton } from '@/components/auth-button'
import { UpgradeButton } from '@/components/upgrade-button'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import Link from 'next/link'
import { trackFormulaGenerated } from '@/lib/analytics/events'

type Platform = 'excel' | 'google-sheets'

interface FormulaResponse {
  formula: string
  explanation: string
  complexity: 'Basic' | 'Intermediate' | 'Advanced'
}

export default function Home() {
  const [input, setInput] = useState('')
  const [platform, setPlatform] = useState<Platform>('excel')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<FormulaResponse | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [usage, setUsage] = useState<{ count: number; limit: number; isPremium: boolean } | null>(null)

  useEffect(() => {
    const supabase = createClient()
    
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        fetchUsage()
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchUsage()
      } else {
        setUsage(null)
      }
    })

    // Handle Stripe redirects
    const params = new URLSearchParams(window.location.search)
    if (params.get('success') === 'true') {
      toast.success('Payment successful! You now have unlimited access.')
      fetchUsage()
      window.history.replaceState({}, '', window.location.pathname)
    } else if (params.get('canceled') === 'true') {
      toast.info('Payment canceled')
      window.history.replaceState({}, '', window.location.pathname)
    }

    return () => subscription.unsubscribe()
  }, [])

  const fetchUsage = async () => {
    try {
      const response = await fetch('/api/usage')
      if (response.ok) {
        const data = await response.json()
        setUsage(data)
      }
    } catch (error) {
      console.error('Failed to fetch usage:', error)
    }
  }

  const handleGenerate = async () => {
    if (!input.trim()) {
      toast.error('Please describe your spreadsheet problem')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ input, platform }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || 'Failed to generate formula')
        return
      }

      if ('error' in data) {
        toast.error(data.error)
        return
      }

      setResult(data)
      toast.success('Formula generated successfully!')
      
      // Track analytics (check cache header)
      const wasCached = response.headers.get('x-cache') === 'HIT'
      trackFormulaGenerated(platform, data.complexity, wasCached, {
        userId: user?.id,
      })
      
      if (user) {
        fetchUsage()
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (result?.formula) {
      navigator.clipboard.writeText(result.formula)
      toast.success('Formula copied to clipboard!')
      
      // Track copy event
      trackFormulaGenerated(platform, result.complexity, false, {
        action: 'copied',
        userId: user?.id,
      })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Top Header */}
      <div className="border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Excel Formula Bot</h2>
            <AuthButton />
          </div>
          {usage && (
            <div className="mt-2 flex items-center justify-between">
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {usage.isPremium ? (
                  <span className="text-green-600 dark:text-green-400 font-medium">Premium: Unlimited formulas</span>
                ) : (
                  <span>Formulas used today: {usage.count}/{usage.limit}</span>
                )}
              </div>
              {!usage.isPremium && <UpgradeButton />}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Excel Formula Bot
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Get instant Excel and Google Sheets formulas powered by AI
            </p>
          </div>

          {/* Main Card */}
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle>Describe Your Problem</CardTitle>
              <CardDescription>
                Tell us what you want to accomplish in your spreadsheet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Platform Toggle */}
              <div className="flex gap-2">
                <Button
                  variant={platform === 'excel' ? 'default' : 'outline'}
                  onClick={() => setPlatform('excel')}
                  className="flex-1"
                >
                  Excel
                </Button>
                <Button
                  variant={platform === 'google-sheets' ? 'default' : 'outline'}
                  onClick={() => setPlatform('google-sheets')}
                  className="flex-1"
                >
                  Google Sheets
                </Button>
              </div>

              {/* Input */}
              <Textarea
                placeholder="e.g., How do I calculate the age from a date of birth in column A?"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  // Ctrl/Cmd + Enter to generate
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !loading && input.trim()) {
                    e.preventDefault()
                    handleGenerate()
                  }
                }}
                className="min-h-[120px] text-base"
                disabled={loading}
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Press <kbd className="px-1.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded">Enter</kbd> to generate
              </p>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={loading || !input.trim()}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Formula'
                )}
              </Button>

              {/* Loading Skeleton */}
              {loading && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-10 w-10 rounded-md" />
                  </div>
                  <Skeleton className="h-24 w-full rounded-lg" />
                </div>
              )}

              {/* Result */}
              {result && !loading && (
                <div className="space-y-4 pt-4 border-t animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">Formula</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {result.explanation}
                      </p>
                      <span className="inline-block mt-2 px-2 py-1 text-xs font-medium rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {result.complexity}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleCopy}
                      className="shrink-0"
                      title="Copy formula (Ctrl+C)"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                    <code>{result.formula}</code>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!result && !loading && (
                <EmptyState
                  icon={Sparkles}
                  title="Ready to generate a formula"
                  description="Enter your spreadsheet problem above and click Generate to get started."
                />
              )}
            </CardContent>
          </Card>

          {/* Footer Info */}
          <div className="mt-8 text-center space-y-4">
            {!usage?.isPremium && (
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold text-lg mb-2">Unlock Unlimited Formulas</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Get lifetime access for just $19. No subscriptions, no recurring fees.
                </p>
                <UpgradeButton />
              </div>
            )}
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Free users get 5 formulas per day. {usage?.isPremium ? 'You have unlimited access!' : 'Upgrade for unlimited access.'}
            </p>
          </div>

          {/* SEO Footer Links */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Popular Formulas</h3>
            <div className="flex flex-wrap gap-4 justify-center text-sm">
              <Link href="/formula/how-to-calculate-age-from-dob" className="text-blue-600 dark:text-blue-400 hover:underline">
                Calculate Age from DOB
              </Link>
              <Link href="/formula/how-to-vlookup" className="text-blue-600 dark:text-blue-400 hover:underline">
                VLOOKUP Guide
              </Link>
              <Link href="/formula/how-to-sum-if" className="text-blue-600 dark:text-blue-400 hover:underline">
                SUMIF Function
              </Link>
              <Link href="/formula/how-to-remove-duplicates" className="text-blue-600 dark:text-blue-400 hover:underline">
                Remove Duplicates
              </Link>
              <Link href="/formula/how-to-concatenate" className="text-blue-600 dark:text-blue-400 hover:underline">
                Concatenate Cells
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
