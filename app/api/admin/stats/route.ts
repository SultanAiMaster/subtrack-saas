import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'
import { isAdmin } from '@/lib/supabase/db'

// Middleware to check admin
async function checkAdmin() {
  const adminCheck = await isAdmin()
  if (!adminCheck) {
    return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 })
  }
  return null
}

// GET all stats
export async function GET(request: Request) {
  const adminError = await checkAdmin()
  if (adminError) return adminError

  try {
    // Get all users
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    // Get all subscriptions
    const { data: subscriptions } = await supabase
      .from('subscriptions')
      .select('*')
      .order('created_at', { ascending: false })

    // Get all payments
    const { data: payments } = await supabase
      .from('payments')
      .select('*')
      .eq('status', 'success')

    // Calculate stats
    const stats = {
      total_users: profiles?.length || 0,
      admin_users: profiles?.filter(p => p.role === 'admin').length || 0,
      blocked_users: profiles?.filter(p => p.is_blocked).length || 0,
      active_users: profiles?.filter(p => !p.is_blocked).length || 0,
      pro_users: profiles?.filter(p => p.plan === 'pro').length || 0,
      free_users: profiles?.filter(p => p.plan === 'free').length || 0,
      total_subscriptions: subscriptions?.length || 0,
      total_revenue: payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0,
    }

    return NextResponse.json({ stats, profiles, subscriptions })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST block/unblock user
export async function POST(request: Request) {
  const adminError = await checkAdmin()
  if (adminError) return adminError

  try {
    const body = await request.json()
    const { user_id, block } = body

    if (!user_id) {
      return NextResponse.json({ error: 'user_id required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('profiles')
      .update({ is_blocked: block })
      .eq('id', user_id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}