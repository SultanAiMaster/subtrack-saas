'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { getCurrentProfile, getUserSubscriptions, getMonthlySpending, getSubscriptionInsights } from '@/lib/supabase/db'
import type { Profile, Subscription } from '@/lib/supabase/client'
import { 
  Shield, 
  Plus, 
  TrendingDown, 
  AlertTriangle, 
  CreditCard, 
  Calendar,
  Trash2,
  Settings,
  LogOut,
  Crown,
  Zap
} from 'lucide-react'

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [spending, setSpending] = useState({ monthly: 0, yearly: 0, total_monthly: 0 })
  const [insights, setInsights] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const profileData = await getCurrentProfile()
      if (!profileData) {
        window.location.href = '/login'
        return
      }
      setProfile(profileData)

      const subscriptionsData = await getUserSubscriptions(profileData.id)
      setSubscriptions(subscriptionsData)

      const spendingData = await getMonthlySpending(profileData.id)
      setSpending(spendingData)

      const insightsData = await getSubscriptionInsights(profileData.id)
      setInsights(insightsData)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">SubTrack</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/upgrade" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-medium flex items-center gap-2">
              <Crown className="w-4 h-4" />
              {profile?.plan === 'pro' ? 'Pro Plan' : 'Upgrade to Pro'}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}! 👋
          </h1>
          <p className="text-muted-foreground">Here's your subscription overview</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <CreditCard className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Active</span>
            </div>
            <div className="text-3xl font-bold">{insights?.active_count || 0}</div>
            <div className="text-sm text-muted-foreground">subscriptions</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingDown className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Monthly</span>
            </div>
            <div className="text-3xl font-bold">₹{spending.total_monthly.toFixed(0)}</div>
            <div className="text-sm text-muted-foreground">per month</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              <span className="text-sm text-muted-foreground">Waste</span>
            </div>
            <div className="text-3xl font-bold">₹{insights?.potential_waste.toFixed(0) || 0}</div>
            <div className="text-sm text-muted-foreground">potential savings</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              <span className="text-sm text-muted-foreground">Expiring</span>
            </div>
            <div className="text-3xl font-bold">{insights?.expiring_soon?.length || 0}</div>
            <div className="text-sm text-muted-foreground">this week</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Subscriptions List */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">Your Subscriptions</h2>
                <Link href="/subscriptions/new" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-medium flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add New
                </Link>
              </div>

              {subscriptions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No subscriptions yet</p>
                  <p className="text-sm">Add your first subscription to start tracking</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {subscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="bg-muted rounded-lg p-4 flex items-center justify-between hover:bg-muted/80 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{sub.service_name}</h3>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              sub.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                            }`}>
                              {sub.status}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span>₹{sub.amount} / {sub.billing_cycle}</span>
                          {sub.next_billing_date && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(sub.next_billing_date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-muted-foreground hover:text-foreground">
                          <Settings className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-400 hover:text-red-300">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Insights Panel */}
          <div className="space-y-6">
            {/* Insights Card */}
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-primary" />
                Insights
              </h3>
              <div className="space-y-4">
                {insights?.expiring_soon && insights.expiring_soon.length > 0 && (
                  <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
                    <p className="font-medium text-orange-400 mb-2">Expiring Soon</p>
                    <ul className="space-y-1 text-sm">
                      {insights.expiring_soon.map((sub: any) => (
                        <li key={sub.id} className="flex items-center justify-between">
                          <span>{sub.service_name}</span>
                          <span>{new Date(sub.next_billing_date).toLocaleDateString()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {insights?.duplicate_services && insights.duplicate_services.length > 0 && (
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                    <p className="font-medium text-yellow-400 mb-2">Possible Duplicates</p>
                    <ul className="space-y-1 text-sm">
                      {insights.duplicate_services.map((service: string, idx: number) => (
                        <li key={idx}>• {service}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {insights?.potential_waste > 0 && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                    <p className="font-medium text-red-400 mb-2">Potential Waste</p>
                    <p className="text-sm">₹{insights.potential_waste.toFixed(0)} in yearly payments without auto-renewal</p>
                  </div>
                )}

                {(!insights?.expiring_soon || insights.expiring_soon.length === 0) &&
                 (!insights?.duplicate_services || insights.duplicate_services.length === 0) &&
                 insights?.potential_waste === 0 && (
                  <p className="text-muted-foreground text-sm">No urgent insights</p>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Subscriptions</span>
                  <span className="font-medium">{insights?.total_count || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Monthly Spending</span>
                  <span className="font-medium">₹{spending.monthly}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Yearly Spending</span>
                  <span className="font-medium">₹{spending.yearly}</span>
                </div>
                {insights?.highest_subscription && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Highest Cost</span>
                    <span className="font-medium">{insights.highest_subscription}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Pro Upgrade Card for Free Users */}
            {profile?.plan === 'free' && (
              <Link href="/upgrade" className="block bg-gradient-to-br from-primary to-purple-600 rounded-xl p-6 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <Crown className="w-6 h-6" />
                  <h3 className="text-xl font-semibold">Upgrade to Pro</h3>
                </div>
                <ul className="space-y-2 mb-4 text-sm">
                  <li>✓ Unlimited subscriptions</li>
                  <li>✓ Gmail auto-detection</li>
                  <li>✓ Advanced insights</li>
                  <li>✓ Billing date alerts</li>
                </ul>
                <div className="text-right">
                  <span className="text-2xl font-bold">₹199</span>
                  <span className="text-sm opacity-80">/month</span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}