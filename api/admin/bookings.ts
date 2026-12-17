import type { VercelRequest, VercelResponse } from '@vercel/node'
import { mapBookingRowToSummary, settleVerifiedPaystackPayment } from '../../server/bookingService.js'
import { createSupabaseAdmin, getServerConfig } from '../../server/env.js'
import { applyCors, getQueryParams, readJsonBody, requireAdminUser, sendJson } from '../../server/http.js'
import { verifyPaystackTransaction } from '../../server/paystack.js'

interface AdminPatchBody {
  bookingId?: string
  action?:
    | 'check_in'
    | 'check_out'
    | 'cancel'
    | 'confirm_payment'
    | 'verify_payment'
    | 'update_notes'
  reason?: string
  adminNotes?: string
  paymentNote?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return

  try {
    const supabase = createSupabaseAdmin()
    const admin = await requireAdminUser(req, res, supabase)
    if (!admin) return

    if (req.method === 'GET') {
      const query = getQueryParams(req)
      const search = (query.get('search') || '').trim().toLowerCase()
      const bookingStatusFilter = (query.get('bookingStatus') || 'all').trim()
      const paymentStatusFilter = (query.get('paymentStatus') || 'all').trim()
      const roomIdFilter = (query.get('roomId') || 'all').trim()
      const dateFilter = (query.get('date') || '').trim()

      const { data: allBookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('*, payments(*)')
        .order('created_at', { ascending: false })

      if (bookingsError) {
        return sendJson(res, 500, { error: bookingsError.message })
      }

      const rows = (allBookings || []) as Array<Record<string, unknown>>
      const todayIso = new Date().toISOString().slice(0, 10)

      // Compute dashboard summary over all persistent records
      const summary = {
        totalBookings: rows.length,
        todayCheckIns: rows.filter(
          (b) =>
            String(b.check_in_date) === todayIso &&
            (b.booking_status === 'confirmed' || b.booking_status === 'checked_in')
        ).length,
        todayCheckOuts: rows.filter(
          (b) =>
            String(b.check_out_date) === todayIso &&
            (b.booking_status === 'checked_in' || b.booking_status === 'confirmed')
        ).length,
        upcomingReservations: rows.filter(
          (b) => String(b.check_in_date) > todayIso && b.booking_status === 'confirmed'
        ).length,
        pendingPayments: rows.filter((b) => b.payment_status === 'pending').length,
        confirmedBookings: rows.filter(
          (b) =>
            b.booking_status === 'confirmed' ||
            b.booking_status === 'checked_in' ||
            b.booking_status === 'checked_out'
        ).length,
        totalRevenueNgn: rows
          .filter((b) => b.payment_status === 'paid')
          .reduce((sum, b) => sum + Number(b.total_amount_ngn || 0), 0),
      }

      const filtered = rows
        .filter((b) => {
          if (bookingStatusFilter !== 'all' && b.booking_status !== bookingStatusFilter) {
            return false
          }
          if (paymentStatusFilter !== 'all' && b.payment_status !== paymentStatusFilter) {
            return false
          }
          if (roomIdFilter !== 'all' && b.room_id !== roomIdFilter) {
            return false
          }
          if (dateFilter) {
            const ci = String(b.check_in_date)
            const co = String(b.check_out_date)
            // Matches check-in day, check-out day, or active stay spanning that date
            if (!(ci <= dateFilter && co >= dateFilter)) {
              return false
            }
          }
          if (search) {
            const hay = `${b.booking_reference} ${b.guest_name} ${b.guest_email} ${b.guest_phone} ${b.room_name}`.toLowerCase()
            if (!hay.includes(search)) return false
          }
          return true
        })
        .map((b) => ({
          ...mapBookingRowToSummary(b),
          cancellationReason: b.cancellation_reason ? String(b.cancellation_reason) : null,
          adminNotes: b.admin_notes ? String(b.admin_notes) : null,
          checkedInAt: b.checked_in_at ? String(b.checked_in_at) : null,
          checkedOutAt: b.checked_out_at ? String(b.checked_out_at) : null,
          cancelledAt: b.cancelled_at ? String(b.cancelled_at) : null,
          payments: Array.isArray(b.payments) ? b.payments : [],
        }))

      return sendJson(res, 200, {
        summary,
        bookings: filtered,
      })
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody<AdminPatchBody>(req)
      const bookingId = String(body.bookingId || '').trim()
      const action = body.action

      if (!bookingId || !action) {
        return sendJson(res, 400, { error: 'bookingId and action are required.' })
      }

      const { data: booking, error: fetchError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', bookingId)
        .maybeSingle()

      if (fetchError) {
        return sendJson(res, 500, { error: fetchError.message })
      }
      if (!booking) {
        return sendJson(res, 404, { error: 'Booking not found.' })
      }

      if (action === 'confirm_payment') {
        if (booking.booking_status === 'cancelled') {
          return sendJson(res, 400, {
            error: 'Cancelled reservations cannot be marked as Payment Confirmed.',
          })
        }

        const payRef = String(booking.paystack_reference || '')
        if (!payRef) {
          return sendJson(res, 400, {
            error: 'No payment reference exists for this reservation.',
          })
        }

        if (booking.payment_status === 'paid' && booking.booking_status !== 'pending') {
          return sendJson(res, 200, {
            ok: true,
            message: 'Reservation payment is already confirmed.',
            booking: mapBookingRowToSummary(booking as Record<string, unknown>),
          })
        }

        const totalKobo = Math.round(Number(booking.total_amount_ngn || 0) * 100)
        const note = body.paymentNote
          ? String(body.paymentNote).trim()
          : `Bank transfer verified by administrator (${admin.adminEmail})`

        const { data: settleRows, error: settleError } = await supabase.rpc(
          'settle_paystack_payment_atomic',
          {
            p_payment_reference: payRef,
            p_paid_amount_kobo: totalKobo,
            p_currency: 'NGN',
            p_channel: 'bank_transfer',
            p_gateway_response: note,
            p_paystack_tx_id: null,
            p_paid_at: new Date().toISOString(),
            p_raw_payload: {
              confirmedBy: admin.adminEmail,
              method: 'bank_transfer',
              note,
              confirmedAt: new Date().toISOString(),
            },
          }
        )

        if (settleError) {
          return sendJson(res, 500, { error: settleError.message })
        }

        const settle = Array.isArray(settleRows) ? settleRows[0] : settleRows
        const { data: updatedBooking } = await supabase
          .from('bookings')
          .select('*')
          .eq('id', bookingId)
          .single()

        if (settle?.conflict_overbooked) {
          return sendJson(res, 409, {
            error:
              settle.error_message ||
              'Room inventory conflict detected while confirming reservation.',
          })
        }

        if (!settle?.ok) {
          return sendJson(res, 400, {
            error: settle?.error_message || 'Unable to confirm payment.',
          })
        }

        return sendJson(res, 200, {
          ok: true,
          message: 'Payment Confirmed. Reservation is now Confirmed & Paid.',
          booking: updatedBooking
            ? mapBookingRowToSummary(updatedBooking as Record<string, unknown>)
            : null,
        })
      }

      if (action === 'verify_payment') {
        const config = getServerConfig({ requirePaystack: true })
        const payRef = String(booking.paystack_reference || '')
        if (!payRef) {
          return sendJson(res, 400, { error: 'No Paystack reference exists for this booking.' })
        }
        const txData = await verifyPaystackTransaction({
          secretKey: config.paystackSecretKey,
          reference: payRef,
        })
        const result = await settleVerifiedPaystackPayment(supabase, payRef, txData)
        return sendJson(res, 200, result)
      }

      if (action === 'check_in') {
        if (booking.payment_status !== 'paid') {
          return sendJson(res, 400, {
            error: 'Unpaid reservations cannot be checked in until payment is verified.',
          })
        }
        if (booking.booking_status !== 'confirmed') {
          return sendJson(res, 400, {
            error: `Only confirmed reservations can be checked in (current status: ${booking.booking_status}).`,
          })
        }

        const { data: updated, error: updateError } = await supabase
          .from('bookings')
          .update({
            booking_status: 'checked_in',
            checked_in_at: new Date().toISOString(),
          })
          .eq('id', bookingId)
          .select('*')
          .single()

        if (updateError) return sendJson(res, 500, { error: updateError.message })
        return sendJson(res, 200, {
          ok: true,
          message: 'Guest marked as Checked-in.',
          booking: mapBookingRowToSummary(updated as Record<string, unknown>),
        })
      }

      if (action === 'check_out') {
        if (booking.booking_status !== 'checked_in') {
          return sendJson(res, 400, {
            error: `Only currently checked-in guests can be checked out (current status: ${booking.booking_status}).`,
          })
        }

        const { data: updated, error: updateError } = await supabase
          .from('bookings')
          .update({
            booking_status: 'checked_out',
            checked_out_at: new Date().toISOString(),
          })
          .eq('id', bookingId)
          .select('*')
          .single()

        if (updateError) return sendJson(res, 500, { error: updateError.message })
        return sendJson(res, 200, {
          ok: true,
          message: 'Guest marked as Checked-out.',
          booking: mapBookingRowToSummary(updated as Record<string, unknown>),
        })
      }

      if (action === 'cancel') {
        if (booking.booking_status === 'checked_out') {
          return sendJson(res, 400, {
            error: 'Completed (Checked-out) stays cannot be cancelled.',
          })
        }
        if (booking.booking_status === 'cancelled') {
          return sendJson(res, 400, {
            error: 'Reservation is already cancelled.',
          })
        }

        const reason = body.reason ? String(body.reason).trim() : 'Cancelled by hotel administrator'
        if (reason.length < 3) {
          return sendJson(res, 400, { error: 'Please provide a brief cancellation reason.' })
        }

        const { data: updated, error: updateError } = await supabase
          .from('bookings')
          .update({
            booking_status: 'cancelled',
            cancelled_at: new Date().toISOString(),
            expires_at: new Date().toISOString(),
            cancellation_reason: reason,
          })
          .eq('id', bookingId)
          .select('*')
          .single()

        if (updateError) return sendJson(res, 500, { error: updateError.message })
        return sendJson(res, 200, {
          ok: true,
          message: 'Reservation cancelled and room inventory released.',
          booking: mapBookingRowToSummary(updated as Record<string, unknown>),
        })
      }

      if (action === 'update_notes') {
        const { data: updated, error: updateError } = await supabase
          .from('bookings')
          .update({
            admin_notes: body.adminNotes ? String(body.adminNotes).trim() : null,
          })
          .eq('id', bookingId)
          .select('*')
          .single()

        if (updateError) return sendJson(res, 500, { error: updateError.message })
        return sendJson(res, 200, {
          ok: true,
          message: 'Booking notes updated.',
          booking: mapBookingRowToSummary(updated as Record<string, unknown>),
        })
      }

      return sendJson(res, 400, { error: 'Unsupported booking action.' })
    }

    return sendJson(res, 405, { error: 'Method not allowed.' })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Admin bookings request failed.',
    })
  }
}
