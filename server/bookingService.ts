import crypto from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { evaluatePaystackTransaction, type PaystackVerifyData } from './paystack.js'

export interface BookingSummaryDto {
  id: string
  bookingReference: string
  roomId: string
  roomName: string
  categoryName: string
  roomsCount: number
  checkInDate: string
  checkOutDate: string
  nights: number
  adults: number
  children: number
  guestName: string
  guestEmail: string
  guestPhone: string
  specialRequests: string | null
  pricePerNightNgn: number
  totalAmountNgn: number
  currency: string
  bookingStatus: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded'
  paystackReference: string | null
  paidAt: string | null
  confirmedAt: string | null
  createdAt: string
}

export function generateBookingReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `GC-${datePart}-${randomPart}`
}

export function generatePaymentReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase()
  return `GCPAY-${datePart}-${randomPart}`
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime())
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function calculateNightsUtc(checkIn: string, checkOut: string): number {
  if (!isValidIsoDate(checkIn) || !isValidIsoDate(checkOut)) return 0
  const start = new Date(`${checkIn}T00:00:00Z`).getTime()
  const end = new Date(`${checkOut}T00:00:00Z`).getTime()
  const nights = Math.round((end - start) / (1000 * 60 * 60 * 24))
  return nights > 0 ? nights : 0
}

export function mapBookingRowToSummary(row: Record<string, unknown>): BookingSummaryDto {
  return {
    id: String(row.id),
    bookingReference: String(row.booking_reference),
    roomId: String(row.room_id),
    roomName: String(row.room_name),
    categoryName: String(row.category_name),
    roomsCount: Number(row.rooms_count),
    checkInDate: String(row.check_in_date),
    checkOutDate: String(row.check_out_date),
    nights: Number(row.nights),
    adults: Number(row.adults),
    children: Number(row.children),
    guestName: String(row.guest_name),
    guestEmail: String(row.guest_email),
    guestPhone: String(row.guest_phone),
    specialRequests: row.special_requests ? String(row.special_requests) : null,
    pricePerNightNgn: Number(row.price_per_night_ngn),
    totalAmountNgn: Number(row.total_amount_ngn),
    currency: String(row.currency || 'NGN'),
    bookingStatus: row.booking_status as BookingSummaryDto['bookingStatus'],
    paymentStatus: row.payment_status as BookingSummaryDto['paymentStatus'],
    paystackReference: row.paystack_reference ? String(row.paystack_reference) : null,
    paidAt: row.paid_at ? String(row.paid_at) : null,
    confirmedAt: row.confirmed_at ? String(row.confirmed_at) : null,
    createdAt: String(row.created_at),
  }
}

export async function settleVerifiedPaystackPayment(
  supabase: SupabaseClient,
  reference: string,
  txData: PaystackVerifyData
): Promise<{
  outcome: 'paid' | 'pending' | 'failed'
  message: string
  booking: BookingSummaryDto | null
  alreadySettled: boolean
  conflictOverbooked: boolean
}> {
  const { data: paymentRow, error: payLookupError } = await supabase
    .from('payments')
    .select('id, booking_id, reference, amount_kobo, currency, status')
    .eq('reference', reference)
    .maybeSingle()

  if (payLookupError) {
    throw new Error(`Database error looking up payment: ${payLookupError.message}`)
  }
  if (!paymentRow) {
    return {
      outcome: 'failed',
      message: 'Payment reference was not found in Galaxy Cottage records.',
      booking: null,
      alreadySettled: false,
      conflictOverbooked: false,
    }
  }

  const evaluation = evaluatePaystackTransaction(
    txData,
    Number(paymentRow.amount_kobo),
    String(paymentRow.currency || 'NGN')
  )

  if (evaluation.kind === 'paid') {
    const { data: settleRows, error: settleError } = await supabase.rpc(
      'settle_paystack_payment_atomic',
      {
        p_payment_reference: reference,
        p_paid_amount_kobo: evaluation.amountKobo,
        p_currency: evaluation.currency,
        p_channel: evaluation.channel,
        p_gateway_response: evaluation.gatewayResponse,
        p_paystack_tx_id: evaluation.transactionId,
        p_paid_at: evaluation.paidAt,
        p_raw_payload: txData,
      }
    )

    if (settleError) {
      throw new Error(`Failed to settle verified payment: ${settleError.message}`)
    }

    const settle = Array.isArray(settleRows) ? settleRows[0] : settleRows
    const { data: bookingRow } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', paymentRow.booking_id)
      .maybeSingle()

    const booking = bookingRow ? mapBookingRowToSummary(bookingRow as Record<string, unknown>) : null

    if (settle?.conflict_overbooked) {
      return {
        outcome: 'pending',
        message:
          settle.error_message ||
          'Payment succeeded, but room availability changed after timeout. Reception will contact you immediately.',
        booking,
        alreadySettled: false,
        conflictOverbooked: true,
      }
    }

    if (!settle?.ok) {
      throw new Error(settle?.error_message || 'Payment verification failed during settlement.')
    }

    return {
      outcome: 'paid',
      message: 'Payment verified successfully. Your reservation is confirmed and paid.',
      booking,
      alreadySettled: Boolean(settle.already_settled),
      conflictOverbooked: false,
    }
  }

  if (evaluation.kind === 'failed') {
    // Only mark failed if it wasn't already paid earlier
    if (paymentRow.status !== 'paid') {
      await supabase
        .from('payments')
        .update({
          status: 'failed',
          gateway_response: evaluation.gatewayResponse || evaluation.reason,
          raw_payload: txData,
          verified_at: new Date().toISOString(),
        })
        .eq('id', paymentRow.id)

      await supabase
        .from('bookings')
        .update({
          payment_status: 'failed',
          expires_at: new Date().toISOString(),
        })
        .eq('id', paymentRow.booking_id)
        .neq('payment_status', 'paid')
    }

    const { data: bookingRow } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', paymentRow.booking_id)
      .maybeSingle()

    return {
      outcome: 'failed',
      message: evaluation.reason,
      booking: bookingRow ? mapBookingRowToSummary(bookingRow as Record<string, unknown>) : null,
      alreadySettled: false,
      conflictOverbooked: false,
    }
  }

  // Pending / abandoned on Paystack — do NOT confirm booking
  if (paymentRow.status !== 'paid') {
    await supabase
      .from('payments')
      .update({
        gateway_response: evaluation.gatewayResponse || evaluation.reason,
        raw_payload: txData,
      })
      .eq('id', paymentRow.id)
  }

  const { data: bookingRow } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', paymentRow.booking_id)
    .maybeSingle()

  return {
    outcome: 'pending',
    message: evaluation.reason,
    booking: bookingRow ? mapBookingRowToSummary(bookingRow as Record<string, unknown>) : null,
    alreadySettled: false,
    conflictOverbooked: false,
  }
}
