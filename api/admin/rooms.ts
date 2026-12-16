import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createSupabaseAdmin } from '../../server/env.js'
import { applyCors, readJsonBody, requireAdminUser, sendJson } from '../../server/http.js'

interface RoomPatchBody {
  roomId?: string
  totalUnits?: number
  pricePerNight?: number
  isAvailable?: boolean
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return

  try {
    const supabase = createSupabaseAdmin()
    const admin = await requireAdminUser(req, res, supabase)
    if (!admin) return

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('price_per_night', { ascending: true })

      if (error) return sendJson(res, 500, { error: error.message })
      return sendJson(res, 200, { rooms: data || [] })
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody<RoomPatchBody>(req)
      const roomId = String(body.roomId || '').trim()
      if (!roomId) {
        return sendJson(res, 400, { error: 'roomId is required.' })
      }

      const updates: Record<string, unknown> = {}
      if (body.totalUnits != null) {
        const units = Math.floor(Number(body.totalUnits))
        if (!Number.isFinite(units) || units < 0 || units > 500) {
          return sendJson(res, 400, { error: 'Total units must be a whole number between 0 and 500.' })
        }
        updates.total_units = units
      }
      if (body.pricePerNight != null) {
        const price = Math.round(Number(body.pricePerNight))
        if (!Number.isFinite(price) || price < 1000) {
          return sendJson(res, 400, { error: 'Nightly price must be at least ₦1,000.' })
        }
        updates.price_per_night = price
      }
      if (typeof body.isAvailable === 'boolean') {
        updates.is_available = body.isAvailable
      }

      if (Object.keys(updates).length === 0) {
        return sendJson(res, 400, { error: 'No room changes were provided.' })
      }

      const { data, error } = await supabase
        .from('rooms')
        .update(updates)
        .eq('id', roomId)
        .select('*')
        .single()

      if (error) return sendJson(res, 500, { error: error.message })
      return sendJson(res, 200, { ok: true, room: data })
    }

    return sendJson(res, 405, { error: 'Method not allowed.' })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Admin room update failed.',
    })
  }
}
