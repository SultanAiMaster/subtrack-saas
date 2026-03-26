'use client'

import { useState } from 'react'
import { useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { getCurrentProfile } from '@/lib/supabase/db'
import type { Profile } from '@/lib/supabase/client'
import { Shield, Crown, Check, ArrowLeft, AlertCircle } from 'lucide-react'

export default function UpgradePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const profileData = await getCurrentProfile()
      if (!profileData) {
        window.location.href = '/login'
        return
      }
      setProfile(profileData)
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const initiatePayment = async () => {
    if (!profile) return

    setProcessing(true)
    setError('')

    try {
      // In production, this would call PayU API
      // For demo, we'll simulate the payment flow

      // Create payment record
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: profile.id,
          amount: 199,
          plan: 'pro',
        }),
      })

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // In production, redirect to PayU checkout
      // For demo, simulate success
      await simulatePaymentSuccess(data.payment_id)

    } catch (err: any) {
      setError(err.message || 'Payment initiation failed')
      setProcessing(false)
    }
  }

  const simulatePaymentSuccess = async (paymentId: string) => {
    // Simulate PayU success callback
    await fetch('/api/payment/success', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        payment_id: paymentId,
        txnid: 'demo_txn_' + Date.now(),
        status: 'success',
      }),
    })

    // Reload profile and redirect
    await loadProfile()
    window.location.href = '/dashboard?upgraded=true'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const isPro = profile?.plan === 'pro'

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">SubTrack</span>
          </Link>
          <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Free Plan */}
          <div className="bg-card border border-border rounded-xl p-8">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold mb-2">Free</h3>
              <p className="text-muted-foreground">Perfect for getting started</p>
              <div className="mt-4">
                <span className="text-4xl font-bold">₹0</span>
                <span className="text-lg text-muted-foreground">/month</span>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              {[
                'Up to 10 subscriptions',
                'Manual entry only',
                'Basic insights',
                'Community support',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              disabled={isPro}
              className={`w-full px-6 py-3 rounded-lg font-medium ${
                isPro ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'border border-border hover:bg-muted'
              }`}
            >
              {isPro ? 'Current Plan' : 'Current Plan'}
            </button>
          </div>

          {/* Pro Plan */}
          <div className="bg-gradient-to-br from-primary to-purple-600 rounded-xl p-8 text-white relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-semibold">
              POPULAR
            </div>

            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Crown className="w-8 h-8" />
                <h3 className="text-2xl font-bold">Pro</h3>
              </div>
              <p className="opacity-80">Everything you need</p>
              <div className="mt-4">
                <span className="text-4xl font-bold">₹199</span>
                <span className="text-lg opacity-80">/month</span>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              {[
                'Unlimited subscriptions',
                'Gmail auto-detection',
                'Advanced insights',
                'Waste detection',
                'Billing date alerts',
                'Priority email support',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <Check className="w-5 h-5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {isPro ? (
              <button
                disabled
                className="w-full px-6 py-3 bg-white text-primary rounded-lg font-medium cursor-not-allowed"
              >
                Current Plan
              </button>
            ) : (
              <button
                onClick={initiatePayment}
                disabled={processing}
                className="w-full px-6 py-3 bg-white text-primary rounded-lg font-medium hover:bg-white/90 disabled:opacity-50"
              >
                {processing ? 'Processing...' : 'Upgrade Now'}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-6 bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400">{error}</span>
          </div>
        )}

        {/* Demo Notice */}
        <div className="mt-8 bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-400">Demo Payment Flow</p>
              <p className="text-sm text-muted-foreground mt-1">
                In production, clicking "Upgrade Now" would redirect to PayU payment gateway.
                For this demo, the payment is simulated and your account will be upgraded to Pro.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}