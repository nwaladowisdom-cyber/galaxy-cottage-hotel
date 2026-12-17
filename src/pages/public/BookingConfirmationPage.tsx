import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  Printer,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { useToast } from '../../context/ToastContext'
import { fetchReservationConfirmation, type BookingSummaryDto } from '../../lib/bookingApi'
import {
  buildWhatsAppReservationMessage,
  buildWhatsAppUrl,
  formatCurrency,
  formatDisplayDate,
} from '../../lib/formatters'

export function BookingConfirmationPage() {
  const [searchParams] = useSearchParams()
  const { config } = useSiteData()
  const { showToast } = useToast()

  const reference = (searchParams.get('reference') || searchParams.get('trxref') || '').trim()
  const bookingReference = (searchParams.get('bookingReference') || '').trim()

  const [loading, setLoading] = useState(true)
  const [outcome, setOutcome] = useState<'paid' | 'pending' | 'failed'>('pending')
  const [message, setMessage] = useState('')
  const [booking, setBooking] = useState<BookingSummaryDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedAccount, setCopiedAccount] = useState(false)
  const [copiedMsg, setCopiedMsg] = useState(false)

  const loadConfirmation = useCallback(async () => {
    if (!reference && !bookingReference) {
      setLoading(false)
      setError('No reservation reference was provided in the confirmation URL.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await fetchReservationConfirmation({
        reference: reference || undefined,
        bookingReference: bookingReference || undefined,
      })
      setOutcome(res.outcome)
      setMessage(res.message)
      setBooking(res.booking)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load your reservation details.'
      )
    } finally {
      setLoading(false)
    }
  }, [reference, bookingReference])

  useEffect(() => {
    void loadConfirmation()
  }, [loadConfirmation])

  const whatsappMessage = booking
    ? buildWhatsAppReservationMessage({
        bookingReference: booking.bookingReference,
        customerName: booking.guestName,
        customerPhone: booking.guestPhone,
        customerEmail: booking.guestEmail,
        roomName: booking.roomName,
        roomsCount: booking.roomsCount,
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate,
        adults: booking.adults,
        children: booking.children,
        nights: booking.nights,
        estimatedTotal: booking.totalAmountNgn,
        currencySymbol: config.currencySymbol,
        specialRequests: booking.specialRequests,
      })
    : ''

  const whatsappUrl = booking ? buildWhatsAppUrl(config.whatsappNumber, whatsappMessage) : ''

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(config.bankDetails.accountNumber)
      setCopiedAccount(true)
      showToast('Account number copied to clipboard.', 'success')
      window.setTimeout(() => setCopiedAccount(false), 2500)
    } catch {
      showToast(`Account Number: ${config.bankDetails.accountNumber}`, 'info')
    }
  }

  const handleCopyWhatsAppMessage = async () => {
    if (!whatsappMessage) return
    try {
      await navigator.clipboard.writeText(whatsappMessage)
      setCopiedMsg(true)
      showToast('Booking & bank transfer message copied.', 'success')
      window.setTimeout(() => setCopiedMsg(false), 2500)
    } catch {
      showToast('Unable to copy automatically.', 'error')
    }
  }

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
            Loading Reservation Details...
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Retrieving your booking summary and bank transfer instructions.
          </p>
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-white border border-red-200 p-10 text-center shadow-sm space-y-5">
          <XCircle className="w-12 h-12 text-red-600 mx-auto" />
          <h1 className="font-display text-3xl font-semibold text-[#0B3B24]">
            Reservation Not Found
          </h1>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">{error}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {(reference || bookingReference) && (
              <button
                type="button"
                onClick={() => void loadConfirmation()}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] text-white font-semibold px-6 py-3 text-xs cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-[#E6C767]" />
                Retry Lookup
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
            className={`rounded-3xl p-7 sm:p-8 border shadow-sm ${
              outcome === 'paid'
                ? 'bg-[#0B3B24] text-white border-[#C9A227]/60'
                : outcome === 'pending'
                  ? 'bg-amber-50 text-amber-950 border-amber-300'
                  : 'bg-red-50 text-red-950 border-red-300'
            }`}
          >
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
                    ? 'Payment Confirmed — Stay Confirmed'
                    : outcome === 'pending'
                      ? 'Pending Payment — Awaiting Transfer Proof'
                      : 'Reservation Cancelled / Unpaid'}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold">
                  {outcome === 'paid'
                    ? 'Your Stay Is Confirmed!'
                    : outcome === 'pending'
                      ? 'Complete Your Bank Transfer & Send Proof on WhatsApp'
                      : 'Reservation Is Not Active'}
                </h1>
                <p
                  className={`text-sm ${
                    outcome === 'paid' ? 'text-white/85' : 'text-current/85'
                  }`}
                >
                  {message}
                </p>
              </div>
            </div>
          </div>

          {/* Bank Transfer Card (Prominent for Pending Payment) */}
          {booking && outcome === 'pending' && (
            <div className="rounded-3xl bg-white border-2 border-[#C9A227]/60 p-6 sm:p-8 shadow-md space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A227]">
                    Bank Transfer Instructions
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B3B24] flex items-center gap-2 mt-0.5">
                    <Building2 className="w-6 h-6 text-[#C9A227] shrink-0" />
                    Pay via Bank Transfer
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6] border border-[#0B3B24]/25 px-4 py-2 text-xs font-semibold text-[#0B3B24] hover:bg-stone-100 cursor-pointer"
                >
                  {copiedAccount ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#C9A227]" />
                  )}
                  <span>{copiedAccount ? 'Account Copied!' : 'Copy Account Number'}</span>
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4">
                  <dt className="text-xs uppercase tracking-wider text-stone-500">Bank</dt>
                  <dd className="font-bold text-[#0B3B24] text-base mt-1">
                    {config.bankDetails.bankName}
                  </dd>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4">
                  <dt className="text-xs uppercase tracking-wider text-stone-500">
                    Account Number
                  </dt>
                  <dd className="font-mono font-bold text-[#0B3B24] text-xl mt-1">
                    {config.bankDetails.accountNumber}
                  </dd>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4">
                  <dt className="text-xs uppercase tracking-wider text-stone-500">Account Name</dt>
                  <dd className="font-bold text-[#0B3B24] text-base mt-1">
                    {config.bankDetails.accountName}
                  </dd>
                </div>
              </dl>

              <div className="rounded-2xl bg-[#F5EED8] border border-[#C9A227]/50 p-4 text-xs sm:text-sm text-[#0B3B24] space-y-1">
                <p className="font-bold">
                  Exact Amount Payable:{' '}
                  {formatCurrency(booking.totalAmountNgn, config.currencySymbol)}
                </p>
                <p className="text-[#1E2421]/90 leading-relaxed">
                  Please transfer the <strong>exact booking amount</strong> above and send your
                  payment proof (receipt/screenshot) to Galaxy Cottage Suites and Hotel on WhatsApp
                  quoting reference <strong>{booking.bookingReference}</strong>. Your reservation is
                  confirmed only after our team verifies your transfer.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1 no-print">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold py-3.5 px-5 text-xs sm:text-sm tracking-wide shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Payment Proof on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyWhatsAppMessage}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0B3B24]/30 hover:bg-stone-50 text-[#0B3B24] font-semibold py-3.5 px-5 text-xs cursor-pointer"
                >
                  {copiedMsg ? (
                    <Check className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#C9A227]" />
                  )}
                  <span>{copiedMsg ? 'Message Copied!' : 'Copy Booking Message'}</span>
                </button>
              </div>
            </div>
          )}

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
                    {booking.paymentStatus === 'paid'
                      ? 'Payment: Payment Confirmed'
                      : booking.paymentStatus === 'pending'
                        ? 'Payment: Pending Payment'
                        : `Payment: ${booking.paymentStatus}`}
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
                    Guest &amp; Amount Summary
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
                  {booking.specialRequests && (
                    <div>
                      <span className="text-xs text-stone-500 block">Special Requests</span>
                      <span className="text-[#1E2421]">{booking.specialRequests}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-stone-200">
                    <span className="text-xs text-stone-500 block">Total Amount Payable</span>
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
                  {outcome === 'pending' && (
                    <button
                      type="button"
                      onClick={() => void loadConfirmation()}
                      className="inline-flex items-center gap-2 rounded-full border border-[#0B3B24]/30 px-5 py-2.5 text-xs font-semibold text-[#0B3B24] hover:bg-stone-50 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#C9A227]" />
                      Refresh Status
                    </button>
                  )}
                  {outcome === 'failed' && (
                    <Link
                      to={retryBookingQuery}
                      className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] px-6 py-2.5 text-xs font-bold"
                    >
                      Book Another Suite
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] hover:bg-[#145A38] text-white px-6 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-[#E6C767]" />
                    Print Summary
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
