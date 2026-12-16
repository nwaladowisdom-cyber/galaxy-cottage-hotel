import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type PaystackMode = 'test' | 'live'

export interface ServerConfig {
  supabaseUrl: string
  supabaseServiceRoleKey: string
  paystackSecretKey: string
  paystackMode: PaystackMode
  siteUrl: string
}

export function getPaystackMode(secretKey: string): PaystackMode {
  if (secretKey.startsWith('sk_live_')) return 'live'
  return 'test'
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  return Boolean(url && key)
}

export function isPaystackConfigured(): boolean {
  return Boolean(process.env.PAYSTACK_SECRET_KEY)
}

export function getServerConfig(options?: { requirePaystack?: boolean }): ServerConfig {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim()
  const supabaseServiceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()
  const paystackSecretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim()
  const allowLive = process.env.PAYSTACK_ALLOW_LIVE === 'true'
  const siteUrl = (
    process.env.SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://galaxy-cottage-hotel.vercel.app')
  )
    .trim()
    .replace(/\/+$/, '')

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error(
      'Database is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment variables.'
    )
  }

  if (options?.requirePaystack) {
    if (!paystackSecretKey) {
      throw new Error('PAYSTACK_SECRET_KEY is missing from server environment variables.')
    }
    const mode = getPaystackMode(paystackSecretKey)
    if (mode === 'live' && !allowLive) {
      throw new Error(
        'Live Paystack key blocked while PAYSTACK_ALLOW_LIVE is not "true". Keep sk_test_... keys active until approved for live payments.'
      )
    }
  }

  return {
    supabaseUrl,
    supabaseServiceRoleKey,
    paystackSecretKey,
    paystackMode: getPaystackMode(paystackSecretKey),
    siteUrl,
  }
}

export function createSupabaseAdmin(): SupabaseClient {
  const { supabaseUrl, supabaseServiceRoleKey } = getServerConfig()
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
