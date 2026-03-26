import Link from 'next/link'
import { ArrowRight, Shield, TrendingDown, Zap, Mail } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <nav className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold">SubTrack</span>
          </div>
          <div className="flex gap-4">
            <Link href="/login" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
              Log in
            </Link>
            <Link href="/register" className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          Track Your Subscriptions
          <span className="text-primary"> Smartly</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Auto-detect subscriptions from Gmail, get waste insights, and save money on unused services.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/register" className="px-8 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 flex items-center gap-2">
            Start Tracking Free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="px-8 py-3 border border-border rounded-lg font-medium hover:bg-muted">
            Log in
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <div className="bg-card border border-border rounded-xl p-6">
            <Mail className="w-12 h-12 text-primary mb-4 mx-auto" />
            <h3 className="text-xl font-semibold mb-2">Auto Detect from Gmail</h3>
            <p className="text-muted-foreground">
              Connect your Gmail and we'll automatically find all your subscriptions from receipts and invoices.
            </p>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <TrendingDown className="w-12 h-12 text-primary mb-4 mx-auto" />
            <h3 className="text-xl font-semibold mb-2">Waste Detection</h3>
            <p className="text-muted-foreground">
              Get insights on unused subscriptions, duplicate services, and opportunities to save.
            </p>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <Zap className="w-12 h-12 text-primary mb-4 mx-auto" />
            <h3 className="text-xl font-semibold mb-2">Alerts & Reminders</h3>
            <p className="text-muted-foreground">
              Never miss a billing date. Get notified before auto-renewal so you can cancel if needed.
            </p>
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold mb-8">Simple, Transparent Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="bg-card border border-border rounded-xl p-8">
              <h3 className="text-2xl font-bold mb-2">Free</h3>
              <p className="text-4xl font-bold mb-4">₹0<span className="text-lg font-normal text-muted-foreground">/month</span></p>
              <ul className="space-y-3 mb-6 text-left">
                <li className="flex gap-2">
                  <span className="text-primary">✓</span>
                  <span>Up to 10 subscriptions</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">✓</span>
                  <span>Manual entry</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">✓</span>
                  <span>Basic insights</span>
                </li>
              </ul>
              <Link href="/register" className="block w-full px-6 py-3 border border-border rounded-lg text-center font-medium hover:bg-muted">
                Get Started Free
              </Link>
            </div>
            <div className="bg-gradient-to-br from-primary to-purple-600 rounded-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-2">Pro</h3>
              <p className="text-4xl font-bold mb-4">₹199<span className="text-lg font-normal opacity-80">/month</span></p>
              <ul className="space-y-3 mb-6 text-left">
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>Unlimited subscriptions</span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>Gmail auto-detection</span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>Advanced insights</span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>Billing date alerts</span>
                </li>
              </ul>
              <Link href="/register" className="block w-full px-6 py-3 bg-white text-primary rounded-lg text-center font-medium hover:bg-white/90">
                Upgrade to Pro
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-muted-foreground">
          <p>&copy; 2026 SubTrack. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}