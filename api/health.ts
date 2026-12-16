import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPaystackMode, isPaystackConfigured, isSupabaseConfigured } from '../server/env.js'
import { applyCors, sendJson } from '../server/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY || ''
  return sendJson(res, 200, {
    ok: true,
    supabaseConfigured: isSupabaseConfigured(),
    paystackConfigured: isPaystackConfigured(),
    paystackMode: secretKey ? getPaystackMode(secretKey) : 'test',
    allowLive: process.env.PAYSTACK_ALLOW_LIVE === 'true',
  })
}
