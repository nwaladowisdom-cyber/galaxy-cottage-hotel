import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  calculateNightsUtc,
  generateBookingReference,
  generatePaymentReference,
  isValidEmail,
  isValidIsoDate,
  mapBookingRowToSummary,
} from '../../server/bookingService.js'
import { createSupabaseAdmin, getServerConfig } from '../../server/env.js'
import { applyCors, readJsonBody, sendJson } from '../../server/http.js'
import { initializePaystackTransaction } from '../../server/paystack.js'

interface InitializeBookingBody {
  roomId?: string
  roomsCount?: number
  checkInDate?: string
  checkOutDate?: string
  adults?: number
  children?: number
  guestName?: string
  guestEmail?: string
  guestPhone?: string
  specialRequests?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  try {
    const config = getServerConfig({ requirePaystack: true })
    const supabase = createSupabaseAdmin()
    const body = await readJsonBody<InitializeBookingBody>(req)

    const roomId = String(body.roomId || '').trim()
    const roomsCount = Math.floor(Number(body.roomsCount || 1))
    const checkInDate = String(body.checkInDate || '').trim()
    const checkOutDate = String(body.checkOutDate || '').trim()
    const adults = Math.floor(Number(body.adults || 1))
    const children = Math.max(0, Math.floor(Number(body.children || 0)))
    const guestName = String(body.guestName || '').trim()
    const guestEmail = String(body.guestEmail || '').trim().toLowerCase()
    const guestPhone = String(body.guestPhone || '').trim()
    const specialRequests = body.specialRequests ? String(body.specialRequests).trim() : null

    if (!roomId) {
      return sendJson(res, 400, { error: 'Please select a room category.' })
    }
    if (!Number.isFinite(roomsCount) || roomsCount < 1 || roomsCount > 20) {
      return sendJson(res, 400, { error: 'Please select a valid number of rooms.' })
    }
    if (!isValidIsoDate(checkInDate) || !isValidIsoDate(checkOutDate)) {
      return sendJson(res, 400, { error: 'Please enter valid check-in and check-out dates.' })
    }

    const todayIso = new Date().toISOString().slice(0, 10)
    if (checkInDate < todayIso) {
      return sendJson(res, 400, { error: 'Check-in date cannot be in the past.' })
    }

    const nights = calculateNightsUtc(checkInDate, checkOutDate)
    if (nights <= 0) {
      return sendJson(res, 400, { error: 'Check-out date must be after check-in date.' })
    }

    if (adults < 1) {
      return sendJson(res, 400, { error: 'At least 1 adult guest is required.' })
    }
    if (!guestName || guestName.length < 2) {
      return sendJson(res, 400, { error: 'Please enter your full name.' })
    }
    if (!isValidEmail(guestEmail)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' })
    }
    if (!guestPhone || guestPhone.replace(/\D/g, '').length < 7) {
      return sendJson(res, 400, { error: 'Please enter a valid phone number.' })
    }

    const bookingReference = generateBookingReference()
    const paymentReference = generatePaymentReference()

    const { data: rpcRows, error: rpcError } = await supabase.rpc('create_pending_booking_atomic', {
      p_booking_reference: bookingReference,
      p_payment_reference: paymentReference,
      p_room_id: roomId,
      p_rooms_count: roomsCount,
      p_check_in: checkInDate,
      p_check_out: checkOutDate,
      p_adults: adults,
      p_children: children,
      p_guest_name: guestName,
      p_guest_email: guestEmail,
      p_guest_phone: guestPhone,
      p_special_requests: specialRequests,
      p_paystack_mode: config.paystackMode,
      p_hold_minutes: 15,
    })

    if (rpcError) {
      return sendJson(res, 500, { error: rpcError.message })
    }

    const created = Array.isArray(rpcRows) ? rpcRows[0] : rpcRows
    if (!created?.ok) {
      return sendJson(res, 409, {
        error: created?.error_message || 'Selected room is unavailable for those dates.',
      })
    }

    const callbackUrl = `${config.siteUrl}/booking/confirmation`

    try {
      const paystackData = await initializePaystackTransaction({
        secretKey: config.paystackSecretKey,
        email: guestEmail,
        amountKobo: Number(created.amount_kobo),
        reference: paymentReference,
        callbackUrl,
        metadata: {
          booking_id: created.booking_id,
          booking_reference: bookingReference,
          room_id: roomId,
          room_name: created.room_name,
          rooms_count: roomsCount,
          check_in_date: checkInDate,
          check_out_date: checkOutDate,
          nights: created.nights,
          customer_name: guestName,
          customer_phone: guestPhone,
          hotel: 'Galaxy Cottage Suites and Hotel',
        },
      })

      await supabase
        .from('bookings')
        .update({
          paystack_access_code: paystackData.access_code,
          paystack_authorization_url: paystackData.authorization_url,
        })
        .eq('id', created.booking_id)

      const { data: bookingRow } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', created.booking_id)
        .single()

      return sendJson(res, 200, {
        authorizationUrl: paystackData.authorization_url,
        accessCode: paystackData.access_code,
        reference: paystackData.reference,
        bookingReference,
        paystackMode: config.paystackMode,
        booking: bookingRow ? mapBookingRowToSummary(bookingRow as Record<string, unknown>) : null,
      })
    } catch (paystackErr) {
      // Release the temporary checkout hold immediately if Paystack initialize failed
      await supabase
        .from('bookings')
        .update({
          payment_status: 'failed',
          expires_at: new Date().toISOString(),
        })
        .eq('id', created.booking_id)

      await supabase
        .from('payments')
        .update({
          status: 'failed',
          gateway_response:
            paystackErr instanceof Error ? paystackErr.message : 'Paystack initialize error',
        })
        .eq('reference', paymentReference)

      return sendJson(res, 502, {
        error:
          paystackErr instanceof Error
            ? paystackErr.message
            : 'Unable to connect to Paystack checkout.',
      })
    }
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Failed to initialize booking payment.',
    })
  }
}
