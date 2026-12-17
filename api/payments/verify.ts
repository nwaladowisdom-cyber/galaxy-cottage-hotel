import type { VercelRequest, VercelResponse } from '@vercel/node'
import { mapBookingRowToSummary } from '../../server/bookingService.js'
import { createSupabaseAdmin, getServerConfig } from '../../server/env.js'
import { applyCors, getQueryParams, sendJson } from '../../server/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  const query = getQueryParams(req)
  const reference = (query.get('reference') || query.get('trxref') || '').trim()
  const bookingReference = (query.get('bookingReference') || '').trim()

  if (!reference && !bookingReference) {
    return sendJson(res, 400, { error: 'Booking reference or payment reference is required.' })
  }

  try {
    getServerConfig()
    const supabase = createSupabaseAdmin()

    let existingBooking: Record<string, unknown> | null = null

    if (bookingReference) {
      const { data: byBooking, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('booking_reference', bookingReference)
        .maybeSingle()

      if (error) return sendJson(res, 500, { error: error.message })
      existingBooking = (byBooking as Record<string, unknown> | null) || null
    } else if (reference) {
      const { data: byPayRef, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('paystack_reference', reference)
        .maybeSingle()

      if (error) return sendJson(res, 500, { error: error.message })
      existingBooking = (byPayRef as Record<string, unknown> | null) || null
    }

    if (!existingBooking) {
      return sendJson(res, 404, { error: 'Reservation reference not found.' })
    }

    const booking = mapBookingRowToSummary(existingBooking)

    if (booking.paymentStatus === 'paid' && booking.bookingStatus !== 'cancelled') {
      return sendJson(res, 200, {
        outcome: 'paid',
        message: 'Payment confirmed by Galaxy Cottage Suites and Hotel. Your reservation is confirmed!',
        booking,
      })
    }

    if (
      booking.bookingStatus === 'cancelled' ||
      booking.paymentStatus === 'failed' ||
      booking.paymentStatus === 'refunded'
    ) {
      return sendJson(res, 200, {
        outcome: 'failed',
        message:
          booking.bookingStatus === 'cancelled'
            ? 'This reservation has been cancelled.'
            : 'Payment for this reservation was marked failed or refunded. Contact reception on WhatsApp for assistance.',
        booking,
      })
    }

    return sendJson(res, 200, {
      outcome: 'pending',
      message:
        'Your reservation is saved with status Pending Payment. Please transfer the exact booking amount to our Zenith Bank account and send your payment proof on WhatsApp for confirmation.',
      booking,
    })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Unable to load reservation confirmation.',
    })
  }
}
