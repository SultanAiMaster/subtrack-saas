import { supabase, createSupabaseAdminClient, type Profile, type Subscription } from './client'

// Get current user profile
export async function getCurrentProfile() {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile as Profile | null
}

// Check if user is admin
export async function isAdmin() {
  const profile = await getCurrentProfile()
  return profile?.role === 'admin'
}

// Get all user subscriptions
export async function getUserSubscriptions(userId: string) {
  const { data } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('next_billing_date', { ascending: true, nullsFirst: false })

  return data as Subscription[] || []
}

// Get monthly spending summary
export async function getMonthlySpending(userId: string) {
  const subscriptions = await getUserSubscriptions(userId)
  const activeSubs = subscriptions.filter(s => s.status === 'active')

  let monthly = 0
  let yearly = 0

  for (const sub of activeSubs) {
    if (sub.billing_cycle === 'monthly') {
      monthly += Number(sub.amount)
    } else if (sub.billing_cycle === 'yearly') {
      yearly += Number(sub.amount)
    }
  }

  return {
    monthly,
    yearly,
    total_monthly: monthly + (yearly / 12),
  }
}

// Get insights (waste detection)
export async function getSubscriptionInsights(userId: string) {
  const subscriptions = await getUserSubscriptions(userId)

  const insights = {
    total_count: subscriptions.length,
    active_count: subscriptions.filter(s => s.status === 'active').length,
    monthly_spend: 0,
    yearly_spend: 0,
    highest_cost: 0,
    highest_subscription: null as string | null,
    potential_waste: 0,
    expiring_soon: [] as Subscription[],
    duplicate_services: [] as string[],
  }

  // Calculate spending
  for (const sub of subscriptions) {
    if (sub.status !== 'active') continue

    if (sub.billing_cycle === 'monthly') {
      insights.monthly_spend += Number(sub.amount)
    } else if (sub.billing_cycle === 'yearly') {
      insights.yearly_spend += Number(sub.amount)
    }

    // Track highest cost
    if (Number(sub.amount) > insights.highest_cost) {
      insights.highest_cost = Number(sub.amount)
      insights.highest_subscription = sub.service_name
    }
  }

  // Check for expiring soon (within 7 days)
  const weekFromNow = new Date()
  weekFromNow.setDate(weekFromNow.getDate() + 7)

  insights.expiring_soon = subscriptions.filter(
    s => s.next_billing_date && new Date(s.next_billing_date) <= weekFromNow && s.status === 'active'
  )

  // Detect potential waste (high yearly without auto-renew)
  insights.potential_waste = subscriptions
    .filter(s => s.status === 'active' && s.billing_cycle === 'yearly' && !s.auto_renew)
    .reduce((sum, s) => sum + Number(s.amount), 0)

  // Detect duplicate service names
  const serviceMap = new Map<string, number>()
  for (const sub of subscriptions) {
    const normalized = sub.service_name.toLowerCase().replace(/\s+/g, '')
    serviceMap.set(normalized, (serviceMap.get(normalized) || 0) + 1)
  }

  insights.duplicate_services = Array.from(serviceMap.entries())
    .filter(([_, count]) => count > 1)
    .map(([name]) => name)

  return insights
}

// Create subscription
export async function createSubscription(subscription: Omit<Subscription, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('subscriptions')
    .insert(subscription)
    .select()
    .single()

  if (error) throw error
  return data as Subscription
}

// Update subscription
export async function updateSubscription(id: string, updates: Partial<Subscription>) {
  const { data, error } = await supabase
    .from('subscriptions')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Subscription
}

// Delete subscription
export async function deleteSubscription(id: string) {
  const { error } = await supabase
    .from('subscriptions')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// ADMIN FUNCTIONS
// Get all profiles (admin only)
export async function getAllProfiles() {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return data as Profile[] || []
}

// Block/Unblock user (admin only)
export async function blockUser(userId: string, block: boolean) {
  const adminClient = createSupabaseAdminClient()
  const { error } = await adminClient
    .from('profiles')
    .update({ is_blocked: block })
    .eq('id', userId)

  if (error) throw error
}

// Get total revenue (admin only)
export async function getTotalRevenue() {
  const { data } = await supabase
    .from('payments')
    .select('amount')
    .eq('status', 'success')

  return data?.reduce((sum, p) => sum + Number(p.amount), 0) || 0
}

// Get all subscriptions (admin only)
export async function getAllSubscriptions() {
  const { data } = await supabase
    .from('subscriptions')
    .select('*')
    .order('created_at', { ascending: false })

  return data || []
}

// Get active vs inactive users (admin only)
export async function getUserStats() {
  const { data: profiles } = await supabase
    .from('profiles')
    .select('role, plan, is_blocked')

  const stats = {
    total_users: profiles?.length || 0,
    admin_users: profiles?.filter(p => p.role === 'admin').length || 0,
    active_users: profiles?.filter(p => !p.is_blocked).length || 0,
    blocked_users: profiles?.filter(p => p.is_blocked).length || 0,
    pro_users: profiles?.filter(p => p.plan === 'pro').length || 0,
    free_users: profiles?.filter(p => p.plan === 'free').length || 0,
  }

  return stats
}