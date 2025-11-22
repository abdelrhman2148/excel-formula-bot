import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser, getUserProfile } from '@/lib/supabase/db'
import { getBusinessMetrics } from '@/lib/analytics/metrics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = {
  title: 'Admin Dashboard - Excel Formula Bot',
  description: 'Business metrics and analytics dashboard',
}

export default async function AdminDashboard() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/')
  }

  const profile = await getUserProfile(user.id)
  
  // Simple admin check - in production, use proper role-based access
  // For now, only allow if user is premium (you can change this logic)
  if (!profile?.is_premium) {
    redirect('/')
  }

  const metrics = await getBusinessMetrics()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Users */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.totalUsers}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {metrics.activeUsers} active (30 days)
                </p>
              </CardContent>
            </Card>

            {/* Premium Users */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Premium Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.premiumUsers}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {metrics.premiumConversionRate.toFixed(1)}% conversion
                </p>
              </CardContent>
            </Card>

            {/* Total Formulas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Formulas Generated
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.totalFormulasGenerated}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Last 30 days
                </p>
              </CardContent>
            </Card>

            {/* Revenue */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">${metrics.revenue}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Lifetime
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Platform Breakdown */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Formulas by Platform</CardTitle>
              <CardDescription>Last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(metrics.formulasByPlatform).map(([platform, count]) => (
                  <div key={platform} className="flex justify-between items-center">
                    <span className="capitalize">{platform}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Complexity Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Formulas by Complexity</CardTitle>
              <CardDescription>Last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(metrics.formulasByComplexity).map(([complexity, count]) => (
                  <div key={complexity} className="flex justify-between items-center">
                    <span>{complexity}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}


