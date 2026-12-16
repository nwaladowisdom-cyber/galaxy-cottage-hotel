import type { VercelRequest, VercelResponse } from '@vercel/node'
import { mapBookingRowToSummary, settleVerifiedPaystackPayment } from '../../server/bookingService.js'
import { createSupabaseAdmin, getServerConfig } from '../../server/env.js'
import { applyCors, getQueryParams, sendJson } from '../../server/http.js'
import { verifyPaystackTransaction } from '../../server/paystack.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  const query = getQueryParams(req)
  const reference = (query.get('reference') || query.get('trxref') || '').trim()
  const bookingReference = (query.get('bookingReference') || '').trim()

  if (!reference && !bookingReference) {
    return sendJson(res, 400, { error: 'Payment reference or bookingReference is required.' })
  }

  try {
    const config = getServerConfig({ requirePaystack: true })
    const supabase = createSupabaseAdmin()

    let paymentReference = reference
    let existingBooking: Record<string, unknown> | null = null

    if (!paymentReference && bookingReference) {
      const { data: byBooking } = await supabase
        .from('bookings')
        .select('*')
        .eq('booking_reference', bookingReference)
        .maybeSingle()

      if (!byBooking) {
        return sendJson(res, 404, { error: 'Booking reference not found.' })
      }
      existingBooking = byBooking as Record<string, unknown>
      paymentReference = String(byBooking.paystack_reference || '')
    } else {
      const { data: byPayRef } = await supabase
        .from('bookings')
        .select('*')
        .eq('paystack_reference', paymentReference)
        .maybeSingle()

      existingBooking = (byPayRef as Record<string, unknown>) || null
    }

    if (!paymentReference) {
      return sendJson(res, 404, { error: 'No Paystack transaction reference exists for this booking.' })
    }

    // If booking was already settled and confirmed/paid in DB (e.g. via webhook),
    // return verified status immediately without risk of double confirmation.
    if (
      existingBooking &&
      existingBooking.payment_status === 'paid' &&
      existingBooking.booking_status !== 'pending'
    ) {
      return sendJson(res, 200, {
        outcome: 'paid',
        message: 'Payment verified. Your reservation is confirmed and paid.',
        booking: mapBookingRowToSummary(existingBooking),
        paystackMode: config.paystackMode,
        alreadySettled: true,
        conflictOverbooked: false,
      })
    }

    const txData = await verifyPaystackTransaction({
      secretKey: config.paystackSecretKey,
      reference: paymentReference,
    })

    const settled = await settleVerifiedPaystackPayment(supabase, paymentReference, txData)
    return sendJson(res, 200, {
      ...settled,
      paystackMode: config.paystackMode,
    })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Unable to verify Paystack transaction.',
    })
  }
}
