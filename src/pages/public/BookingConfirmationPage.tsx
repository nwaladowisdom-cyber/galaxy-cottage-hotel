import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Printer,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { verifyPaystackPayment, type BookingSummaryDto } from '../../lib/bookingApi'
import { formatCurrency, formatDisplayDate } from '../../lib/formatters'

export function BookingConfirmationPage() {
  const [searchParams] = useSearchParams()
  const { config } = useSiteData()

  const reference = (searchParams.get('reference') || searchParams.get('trxref') || '').trim()
  const bookingReference = (searchParams.get('bookingReference') || '').trim()

  const [loading, setLoading] = useState(true)
  const [outcome, setOutcome] = useState<'paid' | 'pending' | 'failed'>('pending')
  const [message, setMessage] = useState('')
  const [booking, setBooking] = useState<BookingSummaryDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [paystackMode, setPaystackMode] = useState<'test' | 'live'>('test')

  const runVerification = useCallback(async () => {
    if (!reference && !bookingReference) {
      setLoading(false)
      setError('No transaction or booking reference was provided in the confirmation URL.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await verifyPaystackPayment({
        reference: reference || undefined,
        bookingReference: bookingReference || undefined,
      })
      setOutcome(res.outcome)
      setMessage(res.message)
      setBooking(res.booking)
      setPaystackMode(res.paystackMode)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not verify your Paystack transaction status.'
      )
    } finally {
      setLoading(false)
    }
  }, [reference, bookingReference])

  useEffect(() => {
    void runVerification()
  }, [runVerification])

  const retryBookingQuery = booking
    ? `/booking?${new URLSearchParams({
        room: booking.roomId,
        checkIn: booking.checkInDate,
        checkOut: booking.checkOutDate,
        adults: String(booking.adults),
        children: String(booking.children),
        rooms: String(booking.roomsCount),
      }).toString()}`
    : '/booking'

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {loading ? (
        <div className="rounded-3xl bg-white border border-stone-200 p-12 text-center shadow-sm space-y-4">
          <Loader2 className="w-10 h-10 text-[#0B3B24] animate-spin mx-auto" />
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B3B24]">
            Verifying Your Payment with Paystack...
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Please wait while we confirm your transaction directly with Paystack before issuing your reservation confirmation.
          </p>
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-white border border-red-200 p-10 text-center shadow-sm space-y-5">
          <XCircle className="w-12 h-12 text-red-600 mx-auto" />
          <h1 className="font-display text-3xl font-semibold text-[#0B3B24]">
            Unable to Verify Reservation
          </h1>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">{error}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {(reference || bookingReference) && (
              <button
                type="button"
                onClick={() => void runVerification()}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] text-white font-semibold px-6 py-3 text-xs cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-[#E6C767]" />
                Retry Verification
              </button>
            )}
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full border border-[#0B3B24]/30 text-[#0B3B24] font-semibold px-6 py-3 text-xs"
            >
              Return to Booking Form
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Banner */}
          <div
            className={`rounded-3xl p-8 border shadow-sm ${
              outcome === 'paid'
                ? 'bg-[#0B3B24] text-white border-[#C9A227]/60'
                : outcome === 'pending'
                  ? 'bg-amber-50 text-amber-950 border-amber-300'
                  : 'bg-red-50 text-red-950 border-red-300'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                {outcome === 'paid' ? (
                  <CheckCircle2 className="w-10 h-10 text-[#E6C767] shrink-0" />
                ) : outcome === 'pending' ? (
                  <Clock className="w-10 h-10 text-amber-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-10 h-10 text-red-600 shrink-0" />
                )}
                <div className="space-y-1">
                  <p
                    className={`text-xs font-bold uppercase tracking-[0.22em] ${
                      outcome === 'paid'
                        ? 'text-[#E6C767]'
                        : outcome === 'pending'
                          ? 'text-amber-700'
                          : 'text-red-700'
                    }`}
                  >
                    {outcome === 'paid'
                      ? 'Booking Confirmed & Paid'
                      : outcome === 'pending'
                        ? 'Payment Pending — Reservation Not Confirmed'
                        : 'Payment Failed — Reservation Unconfirmed'}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold">
                    {outcome === 'paid'
                      ? 'Your Stay Is Confirmed!'
                      : outcome === 'pending'
                        ? 'Payment Not Yet Completed'
                        : 'Payment Was Not Successful'}
                  </h1>
                  <p
                    className={`text-sm ${
                      outcome === 'paid' ? 'text-white/85' : 'text-current/80'
                    }`}
                  >
                    {message}
                  </p>
                </div>
              </div>

              {paystackMode === 'test' && (
                <span className="self-start sm:self-center rounded-full bg-white/15 border border-current/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wider shrink-0">
                  Test Mode
                </span>
              )}
            </div>
          </div>

          {/* Reservation Details Card */}
          {booking && (
            <div className="rounded-3xl bg-white border border-stone-200 p-7 sm:p-9 shadow-sm space-y-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
                <div>
                  <p className="text-xs uppercase tracking-wider text-stone-500">
                    Booking Reference
                  </p>
                  <p className="font-mono text-2xl font-bold text-[#0B3B24]">
                    {booking.bookingReference}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                      booking.bookingStatus === 'confirmed' ||
                      booking.bookingStatus === 'checked_in' ||
                      booking.bookingStatus === 'checked_out'
                        ? 'bg-emerald-100 text-emerald-900'
                        : booking.bookingStatus === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    Booking: {booking.bookingStatus.replace('_', ' ')}
                  </span>
                  <span
                    className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                      booking.paymentStatus === 'paid'
                        ? 'bg-[#0B3B24] text-[#E6C767]'
                        : booking.paymentStatus === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    Payment: {booking.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Reservation Details
                  </h2>
                  <div>
                    <span className="text-xs text-stone-500 block">Room Type</span>
                    <strong className="text-[#0B3B24] text-base">{booking.roomName}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">Rooms &amp; Guests</span>
                    <strong className="text-[#1E2421]">
                      {booking.roomsCount} {booking.roomsCount === 1 ? 'Room' : 'Rooms'} &bull;{' '}
                      {booking.adults} Adult{booking.adults > 1 ? 's' : ''}
                      {booking.children > 0
                        ? `, ${booking.children} Child${booking.children > 1 ? 'ren' : ''}`
                        : ''}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">Check-in</span>
                    <strong className="text-[#1E2421]">
                      {formatDisplayDate(booking.checkInDate)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">Check-out</span>
                    <strong className="text-[#1E2421]">
                      {formatDisplayDate(booking.checkOutDate)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">Nights</span>
                    <strong className="text-[#1E2421]">
                      {booking.nights} {booking.nights === 1 ? 'Night' : 'Nights'}
                    </strong>
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Guest &amp; Payment Information
                  </h2>
                  <div>
                    <span className="text-xs text-stone-500 block">Guest Name</span>
                    <strong className="text-[#1E2421]">{booking.guestName}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">Email Address</span>
                    <strong className="text-[#1E2421]">{booking.guestEmail}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">Phone Number</span>
                    <strong className="text-[#1E2421]">{booking.guestPhone}</strong>
                  </div>
                  {booking.paystackReference && (
                    <div>
                      <span className="text-xs text-stone-500 block">Payment Reference</span>
                      <span className="font-mono text-xs text-stone-700">
                        {booking.paystackReference}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-stone-200">
                    <span className="text-xs text-stone-500 block">Total Amount</span>
                    <strong className="font-display text-2xl font-bold text-[#0B3B24]">
                      {formatCurrency(booking.totalAmountNgn, config.currencySymbol)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 no-print">
                <Link
                  to="/rooms"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B3B24] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4 text-[#C9A227]" />
                  Browse All Rooms
                </Link>

                <div className="flex flex-wrap gap-3">
                  {outcome !== 'paid' && (
                    <>
                      <button
                        type="button"
                        onClick={() => void runVerification()}
                        className="inline-flex items-center gap-2 rounded-full border border-[#0B3B24]/30 px-5 py-2.5 text-xs font-semibold text-[#0B3B24] hover:bg-stone-50 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[#C9A227]" />
                        Re-check Payment Status
                      </button>
                      <Link
                        to={retryBookingQuery}
                        className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] px-6 py-2.5 text-xs font-bold"
                      >
                        Try Payment Again
                      </Link>
                    </>
                  )}
                  {outcome === 'paid' && (
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] hover:bg-[#145A38] text-white px-6 py-2.5 text-xs font-semibold cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-[#E6C767]" />
                      Print Confirmation
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
