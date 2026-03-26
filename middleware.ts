import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Middleware to protect routes
export function middleware(request: NextRequest) {
  // Public paths - no auth required
  const publicPaths = ['/', '/login', '/register', '/api/auth', '/api/payment']
  const isPublicPath = publicPaths.includes(request.nextUrl.pathname)

  // Skip middleware for public paths
  if (isPublicPath || request.nextUrl.pathname.startsWith('/api/auth') || request.nextUrl.pathname.startsWith('/api/payment')) {
    return NextResponse.next()
  }

  // Check for auth token
  const token = request.cookies.get('sb-access-token')

  if (!token) {
    // Redirect to login
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  // Admin route check
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Would need to check admin role from database
    // For now, let it pass (real implementation would check admin role)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}