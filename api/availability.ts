import type { VercelRequest, VercelResponse } from '@vercel/node'
import { calculateNightsUtc, isValidIsoDate } from '../server/bookingService.js'
import { createSupabaseAdmin, isSupabaseConfigured } from '../server/env.js'
import { applyCors, getQueryParams, sendJson } from '../server/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  const query = getQueryParams(req)
  const roomId = (query.get('roomId') || '').trim()
  const checkIn = (query.get('checkIn') || '').trim()
  const checkOut = (query.get('checkOut') || '').trim()
  const roomsCount = Math.max(1, Number(query.get('roomsCount') || 1))

  if (!roomId) {
    return sendJson(res, 400, { error: 'roomId is required.' })
  }
  if (!isValidIsoDate(checkIn) || !isValidIsoDate(checkOut)) {
    return sendJson(res, 400, { error: 'Valid YYYY-MM-DD check-in and check-out dates are required.' })
  }

  const nights = calculateNightsUtc(checkIn, checkOut)
  if (nights <= 0) {
    return sendJson(res, 400, { error: 'Check-out date must be after check-in date.' })
  }

  if (!isSupabaseConfigured()) {
    return sendJson(res, 503, {
      error: 'Live reservation database is not yet configured in environment variables.',
    })
  }

  try {
    const supabase = createSupabaseAdmin()

    const { data: roomRow, error: roomError } = await supabase
      .from('rooms')
      .select('id, name, price_per_night, max_occupancy, total_units, is_available')
      .eq('id', roomId)
      .maybeSingle()

    if (roomError) {
      return sendJson(res, 500, { error: roomError.message })
    }
    if (!roomRow) {
      return sendJson(res, 404, { error: 'Room not found.' })
    }

    const { data: availRows, error: availError } = await supabase.rpc('check_room_availability', {
      p_room_id: roomId,
      p_check_in: checkIn,
      p_check_out: checkOut,
      p_rooms_requested: roomsCount,
      p_exclude_booking_id: null,
    })

    if (availError) {
      return sendJson(res, 500, { error: availError.message })
    }

    const row = Array.isArray(availRows) ? availRows[0] : availRows
    const pricePerNightNgn = Number(roomRow.price_per_night)

    return sendJson(res, 200, {
      roomId: roomRow.id,
      roomName: roomRow.name,
      available: Boolean(row?.available),
      totalUnits: Number(row?.total_units ?? roomRow.total_units),
      bookedUnits: Number(row?.booked_units ?? 0),
      remainingUnits: Number(row?.remaining_units ?? 0),
      reason: String(row?.reason || ''),
      nights,
      roomsCount,
      maxOccupancyPerRoom: Number(roomRow.max_occupancy),
      pricePerNightNgn,
      totalAmountNgn: pricePerNightNgn * nights * roomsCount,
    })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Unable to check availability.',
    })
  }
}
