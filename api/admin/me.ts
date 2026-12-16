import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createSupabaseAdmin } from '../../server/env.js'
import { applyCors, requireAdminUser, sendJson } from '../../server/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  try {
    const supabase = createSupabaseAdmin()
    const admin = await requireAdminUser(req, res, supabase)
    if (!admin) return

    return sendJson(res, 200, {
      authorized: true,
      userId: admin.user.id,
      email: admin.adminEmail,
      fullName: admin.fullName,
    })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Unable to verify administrator session.',
    })
  }
}
