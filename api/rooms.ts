import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createSupabaseAdmin, isSupabaseConfigured } from '../server/env.js'
import { applyCors, sendJson } from '../server/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  if (!isSupabaseConfigured()) {
    return sendJson(res, 200, {
      configured: false,
      rooms: [],
    })
  }

  try {
    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase
      .from('rooms')
      .select('id, category_id, category_name, name, slug, price_per_night, max_adults, max_children, max_occupancy, total_units, is_available')
      .order('price_per_night', { ascending: true })

    if (error) {
      return sendJson(res, 500, { error: error.message })
    }

    return sendJson(res, 200, {
      configured: true,
      rooms: data || [],
    })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Unable to fetch room inventory.',
    })
  }
}
