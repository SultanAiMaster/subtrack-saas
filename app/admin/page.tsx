'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import {
  getCurrentProfile,
  getAllProfiles,
  getAllSubscriptions,
  getTotalRevenue,
  getUserStats,
  blockUser
} from '@/lib/supabase/db'
import type { Profile, Subscription } from '@/lib/supabase/client'
import {
  Shield,
  Users,
  DollarSign,
  TrendingUp,
  Lock,
  LockOpen,
  LogOut,
  Settings,
  AlertCircle
} from 'lucide-react'

export default function AdminDashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [users, setUsers] = useState<Profile[]>([])
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [revenue, setRevenue] = useState(0)
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAdminData()
  }, [])

  const loadAdminData = async () => {
    try {
      const profileData = await getCurrentProfile()
      if (!profileData || profileData.role !== 'admin') {
        window.location.href = '/dashboard'
        return
      }
      setProfile(profileData)

      const [usersData, subsData, revenueData, statsData] = await Promise.all([
        getAllProfiles(),
        getAllSubscriptions(),
        getTotalRevenue(),
        getUserStats(),
      ])

      setUsers(usersData)
      setSubscriptions(subsData)
      setRevenue(revenueData)
      setStats(statsData)
    } catch (error) {
      console.error('Error loading admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleBlock = async (userId: string, isBlocked: boolean) => {
    try {
      await blockUser(userId, !isBlocked)
      loadAdminData()
    } catch (error) {
      alert('Failed to update user status')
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
            <Shield className="w-8 h-8 text-red-500" />
            <span className="text-xl font-bold">SubTrack Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              User Dashboard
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Overview of all users and platform data</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Total Users</span>
            </div>
            <div className="text-3xl font-bold">{stats?.total_users || 0}</div>
            <div className="text-sm text-muted-foreground">
              {stats?.active_users || 0} active
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              <span className="text-sm text-muted-foreground">Revenue</span>
            </div>
            <div className="text-3xl font-bold">₹{revenue.toFixed(0)}</div>
            <div className="text-sm text-muted-foreground">total</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-5 h-5 text-yellow-500" />
              <span className="text-sm text-muted-foreground">Subscriptions</span>
            </div>
            <div className="text-3xl font-bold">{subscriptions.length}</div>
            <div className="text-sm text-muted-foreground">tracked</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-sm text-muted-foreground">Blocked</span>
            </div>
            <div className="text-3xl font-bold">{stats?.blocked_users || 0}</div>
            <div className="text-sm text-muted-foreground">users</div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-6">All Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium">User</th>
                  <th className="text-left py-3 px-4 font-medium">Email</th>
                  <th className="text-left py-3 px-4 font-medium">Plan</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium">Subs</th>
                  <th className="text-left py-3 px-4 font-medium">Joined</th>
                  <th className="text-left py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const userSubs = subscriptions.filter(s => s.user_id === user.id)
                  return (
                    <tr key={user.id} className="border-b border-border hover:bg-muted/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-semibold">
                            {user.full_name?.charAt(0) || user.email.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium">{user.full_name || 'Unknown'}</div>
                            {user.role === 'admin' && (
                              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Admin</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">{user.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          user.plan === 'pro' ? 'bg-primary/10 text-primary' : 'bg-muted'
                        }`}>
                          {user.plan}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`flex items-center gap-1 ${
                          user.is_blocked ? 'text-red-400' : 'text-green-400'
                        }`}>
                          {user.is_blocked ? <Lock className="w-3 h-3" /> : <LockOpen className="w-3 h-3" />}
                          <span className="text-sm">{user.is_blocked ? 'Blocked' : 'Active'}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">{userSubs.length}</td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleBlock(user.id, user.is_blocked)}
                          className={`px-3 py-1 rounded text-sm font-medium ${
                            user.is_blocked
                              ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                              : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                          }`}
                        >
                          {user.is_blocked ? 'Unblock' : 'Block'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Subscriptions */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-2xl font-semibold mb-6">Recent Subscriptions</h2>
          <div className="space-y-3">
            {subscriptions.slice(0, 10).map((sub) => {
              const user = users.find(u => u.id === sub.user_id)
              return (
                <div key={sub.id} className="bg-muted rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{sub.service_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {user?.email} • ₹{sub.amount} / {sub.billing_cycle}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      sub.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {sub.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(sub.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}