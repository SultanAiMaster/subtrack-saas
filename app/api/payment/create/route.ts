import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { user_id, amount, plan } = body

    if (!user_id || !amount || !plan) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create payment record
    const { data, error } = await supabase
      .from('payments')
      .insert({
        user_id,
        amount,
        plan,
        status: 'pending',
        meta_data: {
          initiated_at: new Date().toISOString(),
        },
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // In production, generate PayU checkout URL and return it
    // For demo, return mock payment data
    return NextResponse.json({
      payment_id: data.id,
      payu_key: process.env.PAYU_MERCHANT_KEY,
      // In production, return actual checkout URL
      checkout_url: `https://test.payu.in/merchant?payment_id=${data.id}`,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}