import React, { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Calendar, Check, Copy, Info, MessageCircle, Users } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { useToast } from '../../context/ToastContext'
import { ROOMS } from '../../data/roomsData'
import {
  addDaysISO,
  buildWhatsAppReservationMessage,
  buildWhatsAppUrl,
  calculateNights,
  formatCurrency,
  formatDisplayDate,
  todayISO,
} from '../../lib/formatters'

export function BookingPage() {
  const [searchParams] = useSearchParams()
  const { config } = useSiteData()
  const { showToast } = useToast()

  const today = todayISO()
  const initialCheckIn = searchParams.get('checkIn') || today
  const initialCheckOut =
    searchParams.get('checkOut') && searchParams.get('checkOut')! > initialCheckIn
      ? searchParams.get('checkOut')!
      : addDaysISO(initialCheckIn, 1)
  const initialAdults = Math.max(1, Number(searchParams.get('adults') || 2))
  const initialChildren = Math.max(0, Number(searchParams.get('children') || 0))
  const preselectedRoomId = searchParams.get('room') || ''

  const [selectedRoomId, setSelectedRoomId] = useState(
    ROOMS.find((r) => r.id === preselectedRoomId)?.id || ROOMS[0]?.id || 'general-enquiry'
  )
  const [customRoomPreference, setCustomRoomPreference] = useState('')
  const [checkIn, setCheckIn] = useState(initialCheckIn)
  const [checkOut, setCheckOut] = useState(initialCheckOut)
  const [adults, setAdults] = useState(initialAdults)
  const [children, setChildren] = useState(initialChildren)

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')

  const [readyPayload, setReadyPayload] = useState<{
    message: string
    url: string
  } | null>(null)
  const [copiedMsg, setCopiedMsg] = useState(false)

  const nights = calculateNights(checkIn, checkOut)
  const selectedRoom = useMemo(
    () => ROOMS.find((r) => r.id === selectedRoomId) || null,
    [selectedRoomId]
  )

  const displayRoomName = selectedRoom
    ? selectedRoom.name
    : customRoomPreference.trim() || 'Room / Suite Enquiry (Confirm Options on WhatsApp)'

  const estimatedTotal =
    selectedRoom && selectedRoom.pricePerNight != null && nights > 0
      ? nights * selectedRoom.pricePerNight
      : null

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault()

    if (nights <= 0) {
      showToast('Check-out date must be after check-in date.', 'error')
      return
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      showToast('Please enter your full name, phone number, and email address.', 'error')
      return
    }

    const message = buildWhatsAppReservationMessage({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      roomName: displayRoomName,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      adults,
      children,
      nights,
      estimatedTotal,
      currencySymbol: config.currencySymbol,
      specialRequests: specialRequests.trim() || undefined,
    })

    const url = buildWhatsAppUrl(config.whatsappNumber, message)
    setReadyPayload({ message, url })

    showToast('Opening WhatsApp with your booking enquiry...', 'success')
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleCopyMessage = async () => {
    if (!readyPayload) return
    try {
      await navigator.clipboard.writeText(readyPayload.message)
      setCopiedMsg(true)
      showToast('Booking enquiry message copied to clipboard.', 'success')
      window.setTimeout(() => setCopiedMsg(false), 2500)
    } catch {
      showToast('Could not copy automatically. Please copy the message below.', 'error')
    }
  }

  return (
    <div className="pt-20 pb-20">
      {/* Header */}
      <section className="bg-[#0B3B24] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-[#C9A227]/30">
        <div className="max-w-5xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">
            WhatsApp Room Enquiry
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold">
            Reserve Your Stay at {config.hotelName}
          </h1>
          <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto">
            Select your stay dates, guests, and room preference, then click{' '}
            <strong>BOOK NOW ON WHATSAPP</strong> to discuss availability and payment arrangements directly with our reception desk.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Booking Form */}
          <form
            onSubmit={handleSubmitWhatsApp}
            className="lg:col-span-2 rounded-3xl bg-white border border-stone-200 p-7 sm:p-9 shadow-sm space-y-6"
          >
            <div className="border-b border-stone-200 pb-4">
              <h2 className="font-display text-3xl font-semibold text-[#0B3B24]">
                Booking Enquiry Details
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                All reservations are subject to hotel confirmation via WhatsApp.
              </p>
            </div>

            {/* Room Selection */}
            <div className="space-y-4">
              {ROOMS.length > 0 ? (
                <div>
                  <label
                    htmlFor="booking-room"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
                  >
                    Select Room *
                  </label>
                  <select
                    id="booking-room"
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  >
                    {ROOMS.filter((r) => r.isAvailable).map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                        {room.pricePerNight != null
                          ? ` — ${formatCurrency(room.pricePerNight, config.currencySymbol)}/night`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="booking-room-pref"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
                  >
                    Preferred Room Type or Suite (Optional)
                  </label>
                  <input
                    id="booking-room-pref"
                    type="text"
                    value={customRoomPreference}
                    onChange={(e) => setCustomRoomPreference(e.target.value)}
                    placeholder="e.g. Executive Suite, Deluxe Room, or ask for available options"
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>
              )}

              {/* Dates & Guests */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-checkin"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
                  >
                    Check-in Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#C9A227] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="booking-checkin"
                      type="date"
                      min={today}
                      required
                      value={checkIn}
                      onChange={(e) => {
                        const val = e.target.value
                        setCheckIn(val)
                        if (checkOut <= val) setCheckOut(addDaysISO(val, 1))
                      }}
                      className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-checkout"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
                  >
                    Check-out Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#C9A227] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="booking-checkout"
                      type="date"
                      min={addDaysISO(checkIn, 1)}
                      required
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-adults"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
                  >
                    Adults *
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-[#C9A227] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="booking-adults"
                      value={adults}
                      onChange={(e) => setAdults(Number(e.target.value))}
                      className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Adult' : 'Adults'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-children"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
                  >
                    Children
                  </label>
                  <select
                    id="booking-children"
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Child' : 'Children'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Guest Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
              <div className="sm:col-span-2">
                <label
                  htmlFor="guest-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="guest-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
                >
                  Phone Number *
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 0803 123 4567"
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="guest-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="guest-requests"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1"
              >
                Special Requests (Optional)
              </label>
              <textarea
                id="guest-requests"
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Early check-in request, ground floor preference, airport directions, celebration setup..."
                className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
              />
            </div>

            <div className="rounded-2xl bg-[#F5EED8] border border-[#C9A227]/50 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#0B3B24]">
              <Info className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Reservations Are Subject to Hotel Confirmation</p>
                <p className="text-[#1E2421]/85 mt-0.5">
                  {config.bookingPolicy}
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-bold py-4 text-sm tracking-wide shadow-md transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#E6C767]" />
              <span>BOOK NOW ON WHATSAPP</span>
            </button>
          </form>

          {/* Live Summary & WhatsApp Fallback Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-white border border-[#C9A227]/40 p-6 shadow-md space-y-5">
              <h3 className="font-display text-2xl font-semibold text-[#0B3B24] border-b border-stone-200 pb-3">
                Enquiry Summary
              </h3>

              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">Selected Room</dt>
                  <dd className="font-semibold text-[#0B3B24]">{displayRoomName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Check-in</dt>
                  <dd className="font-semibold text-[#1E2421]">{formatDisplayDate(checkIn)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Check-out</dt>
                  <dd className="font-semibold text-[#1E2421]">{formatDisplayDate(checkOut)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Guests</dt>
                  <dd className="font-semibold text-[#1E2421]">
                    {adults} Adult{adults > 1 ? 's' : ''}
                    {children > 0 ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Duration</dt>
                  <dd className="font-semibold text-[#1E2421]">
                    {nights} Night{nights === 1 ? '' : 's'}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-stone-200 pt-4 space-y-1">
                {estimatedTotal != null ? (
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-semibold text-[#0B3B24]">Estimated Total</span>
                    <span className="text-2xl font-bold text-[#0B3B24]">
                      {formatCurrency(estimatedTotal, config.currencySymbol)}
                    </span>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Estimated Amount
                    </p>
                    <p className="text-sm font-semibold text-[#0B3B24] mt-0.5">
                      Confirmed directly by reception on WhatsApp
                    </p>
                  </div>
                )}
                <p className="text-xs text-stone-500 pt-1">
                  Status: <strong className="text-amber-700">Subject to Hotel Confirmation</strong>
                </p>
              </div>
            </div>

            {readyPayload && (
              <div className="rounded-3xl bg-[#0B3B24] text-white border border-[#C9A227]/50 p-6 shadow-md space-y-4">
                <h4 className="font-display text-xl font-semibold text-[#E6C767]">
                  WhatsApp Enquiry Ready
                </h4>
                <p className="text-xs text-white/85 leading-relaxed">
                  If WhatsApp did not open automatically, tap the button below or copy your pre-filled message to send it manually.
                </p>
                <div className="flex flex-col gap-2.5">
                  <a
                    href={readyPayload.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold py-3 text-xs tracking-wide"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open WhatsApp Now</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white font-semibold py-2.5 text-xs cursor-pointer"
                  >
                    {copiedMsg ? (
                      <Check className="w-4 h-4 text-[#E6C767]" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#E6C767]" />
                    )}
                    <span>{copiedMsg ? 'Message Copied!' : 'Copy Booking Message'}</span>
                  </button>
                </div>
                <pre className="text-[11px] text-white/80 bg-[#072818]/70 rounded-xl p-3 whitespace-pre-wrap font-sans max-h-48 overflow-y-auto border border-white/10">
                  {readyPayload.message}
                </pre>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  )
}
