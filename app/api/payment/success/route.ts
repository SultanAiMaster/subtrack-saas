import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { payment_id, txnid, status } = body

    if (!payment_id || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Update payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .update({
        payu_txn_id: txnid,
        status,
        payment_date: new Date().toISOString(),
      })
      .eq('id', payment_id)
      .select()
      .single()

    if (paymentError || !payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // If payment successful, upgrade user to pro
    if (status === 'success') {
      const proExpiresAt = new Date()
      proExpiresAt.setFullYear(proExpiresAt.getFullYear() + 1)

      await supabase
        .from('profiles')
        .update({
          plan: 'pro',
          pro_expires_at: proExpiresAt.toISOString(),
        })
        .eq('id', payment.user_id)
    }

    return NextResponse.json({
      success: true,
      payment_status: status,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}