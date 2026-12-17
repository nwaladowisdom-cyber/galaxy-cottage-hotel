import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { useToast } from '../../context/ToastContext'
import { ROOMS } from '../../data/roomsData'
import {
  checkRoomAvailability,
  createRoomReservation,
  fetchHealthStatus,
  fetchLiveRooms,
  type AvailabilityResult,
  type LiveRoomRecord,
} from '../../lib/bookingApi'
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
  const navigate = useNavigate()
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
  const initialRoomsCount = Math.max(1, Number(searchParams.get('rooms') || 1))
  const preselectedRoomId = searchParams.get('room') || ''

  const [liveRooms, setLiveRooms] = useState<LiveRoomRecord[] | null>(null)
  const [dbConfigured, setDbConfigured] = useState<boolean | null>(null)

  const [selectedRoomId, setSelectedRoomId] = useState(
    ROOMS.find((r) => r.id === preselectedRoomId)?.id || ROOMS[0]?.id || ''
  )
  const [roomsCount, setRoomsCount] = useState(initialRoomsCount)
  const [checkIn, setCheckIn] = useState(initialCheckIn)
  const [checkOut, setCheckOut] = useState(initialCheckOut)
  const [adults, setAdults] = useState(initialAdults)
  const [children, setChildren] = useState(initialChildren)

  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')

  const [stage, setStage] = useState<'form' | 'review'>('form')
  const [checkingAvailability, setCheckingAvailability] = useState(false)
  const [availability, setAvailability] = useState<AvailabilityResult | null>(null)
  const [availabilityError, setAvailabilityError] = useState<string | null>(null)
  const [submittingReservation, setSubmittingReservation] = useState(false)
  const [copiedAccount, setCopiedAccount] = useState(false)

  // Fetch server health & authoritative DB room inventory/prices
  useEffect(() => {
    let active = true
    Promise.all([fetchHealthStatus().catch(() => null), fetchLiveRooms().catch(() => null)]).then(
      ([health, roomsPayload]) => {
        if (!active) return
        if (health) {
          setDbConfigured(health.supabaseConfigured)
        }
        if (roomsPayload?.configured && roomsPayload.rooms.length > 0) {
          setLiveRooms(roomsPayload.rooms)
        }
      }
    )
    return () => {
      active = false
    }
  }, [])

  const mergedRooms = useMemo(() => {
    if (!liveRooms || liveRooms.length === 0) {
      return ROOMS.map((r) => ({
        ...r,
        totalUnits: 1,
      }))
    }
    const mapById = new Map(liveRooms.map((lr) => [lr.id, lr]))
    return ROOMS.map((r) => {
      const dbRoom = mapById.get(r.id)
      if (!dbRoom) return { ...r, totalUnits: 1 }
      return {
        ...r,
        name: dbRoom.name || r.name,
        categoryName: dbRoom.category_name || r.categoryName,
        pricePerNight: dbRoom.price_per_night,
        maxAdults: dbRoom.max_adults,
        maxChildren: dbRoom.max_children,
        maxOccupancy: dbRoom.max_occupancy,
        isAvailable: dbRoom.is_available,
        totalUnits: dbRoom.total_units,
      }
    })
  }, [liveRooms])

  const selectedRoom = useMemo(
    () => mergedRooms.find((r) => r.id === selectedRoomId) || mergedRooms[0] || null,
    [mergedRooms, selectedRoomId]
  )

  const nights = calculateNights(checkIn, checkOut)
  const pricePerNight = selectedRoom?.pricePerNight ?? 0
  const estimatedTotal = nights > 0 && pricePerNight > 0 ? nights * pricePerNight * roomsCount : 0
  const maxGuestsAllowed = (selectedRoom?.maxOccupancy || 2) * roomsCount
  const totalGuests = adults + children

  // Live availability verification whenever stay parameters change
  useEffect(() => {
    if (!selectedRoom || nights <= 0 || dbConfigured === false) {
      setAvailability(null)
      return
    }

    let cancelled = false
    setCheckingAvailability(true)
    setAvailabilityError(null)

    checkRoomAvailability({
      roomId: selectedRoom.id,
      checkIn,
      checkOut,
      roomsCount,
    })
      .then((res) => {
        if (cancelled) return
        setAvailability(res)
      })
      .catch((err) => {
        if (cancelled) return
        setAvailability(null)
        setAvailabilityError(err instanceof Error ? err.message : 'Unable to check room availability.')
      })
      .finally(() => {
        if (!cancelled) setCheckingAvailability(false)
      })

    return () => {
      cancelled = true
    }
  }, [selectedRoom, checkIn, checkOut, roomsCount, nights, dbConfigured])

  const handleReviewBooking = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedRoom) {
      showToast('Please select a room category.', 'error')
      return
    }
    if (checkIn < today) {
      showToast('Check-in date cannot be in the past.', 'error')
      return
    }
    if (nights <= 0) {
      showToast('Check-out date must be after check-in date.', 'error')
      return
    }
    if (totalGuests > maxGuestsAllowed) {
      showToast(
        `Guest count (${totalGuests}) exceeds capacity for ${roomsCount} room(s) (${maxGuestsAllowed} max). Increase room count or reduce guests.`,
        'error')
      return
    }
    if (!customerName.trim() || customerName.trim().length < 2) {
      showToast('Please enter your full name.', 'error')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      showToast('Please enter a valid email address.', 'error')
      return
    }
    if (customerPhone.replace(/\D/g, '').length < 7) {
      showToast('Please enter a valid phone number.', 'error')
      return
    }
    if (dbConfigured === false) {
      showToast('Online reservation database is not yet configured in environment variables.', 'error')
      return
    }
    if (checkingAvailability) {
      showToast('Please wait while we finish checking availability.', 'info')
      return
    }
    if (availability && !availability.available) {
      showToast(
        availability.reason || 'Selected room is not available for these dates.',
        'error'
      )
      return
    }

    setStage('review')
  }

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(config.bankDetails.accountNumber)
      setCopiedAccount(true)
      showToast('Account number copied to clipboard.', 'success')
      window.setTimeout(() => setCopiedAccount(false), 2500)
    } catch {
      showToast('Copy the account number: 1990237784', 'info')
    }
  }

  const handleContinueToWhatsApp = async () => {
    if (!selectedRoom || submittingReservation) return
    setSubmittingReservation(true)

    try {
      const result = await createRoomReservation({
        roomId: selectedRoom.id,
        roomsCount,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        adults,
        children,
        guestName: customerName.trim(),
        guestEmail: customerEmail.trim(),
        guestPhone: customerPhone.trim(),
        specialRequests: specialRequests.trim() || undefined,
      })

      const savedBooking = result.booking
      const whatsappMsg = buildWhatsAppReservationMessage({
        bookingReference: result.bookingReference,
        customerName: savedBooking?.guestName || customerName.trim(),
        customerPhone: savedBooking?.guestPhone || customerPhone.trim(),
        customerEmail: savedBooking?.guestEmail || customerEmail.trim(),
        roomName: savedBooking?.roomName || selectedRoom.name,
        roomsCount: savedBooking?.roomsCount || roomsCount,
        checkInDate: savedBooking?.checkInDate || checkIn,
        checkOutDate: savedBooking?.checkOutDate || checkOut,
        adults: savedBooking?.adults || adults,
        children: savedBooking?.children ?? children,
        nights: savedBooking?.nights || nights,
        estimatedTotal: savedBooking?.totalAmountNgn ?? estimatedTotal,
        currencySymbol: config.currencySymbol,
        specialRequests: specialRequests.trim() || undefined,
      })

      const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber, whatsappMsg)
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
      showToast('Reservation saved! Opening WhatsApp with your booking details...', 'success')
      navigate(
        `/booking/confirmation?bookingReference=${encodeURIComponent(result.bookingReference)}`
      )
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save your reservation. Please try again.',
        'error'
      )
      setSubmittingReservation(false)
    }
  }

  const maxRoomSelector = Math.max(1, selectedRoom?.totalUnits || 1)

  return (
    <div className="pt-20 pb-20">
      {/* Header */}
      <section className="bg-[#0B3B24] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-[#C9A227]/30">
        <div className="max-w-5xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">
            Online Room Reservation
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold">
            Reserve Your Stay at {config.hotelName}
          </h1>
          <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto">
            Select your suite and dates, check real-time room availability, review your booking total, and continue to WhatsApp with your bank transfer instructions.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        {dbConfigured === false && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Reservation Database Configuration Required</p>
              <p className="mt-0.5">
                Supabase database environment variables are missing. Configure them in Vercel /{' '}
                <code>.env.local</code> before saving live reservations.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left 2 Columns: Step 1 Form OR Step 2 Summary + Bank Details + Continue to WhatsApp */}
          <div className="lg:col-span-2">
            {stage === 'form' ? (
              <form
                onSubmit={handleReviewBooking}
                className="rounded-3xl bg-white border border-stone-200 p-7 sm:p-9 shadow-sm space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
                  <div>
                    <h2 className="font-display text-3xl font-semibold text-[#0B3B24]">
                      Step 1: Dates, Suite &amp; Guest Details
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                      Complete your stay details and confirm room availability before viewing your reservation summary.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6] border border-stone-200 px-3 py-1 text-xs font-semibold text-[#0B3B24]">
                    Step 1 of 2
                  </span>
                </div>

                {/* Room & Units */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-room"
                      className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
                    >
                      Select Room *
                    </label>
                    <select
                      id="booking-room"
                      value={selectedRoom?.id || ''}
                      onChange={(e) => {
                        setSelectedRoomId(e.target.value)
                        setRoomsCount(1)
                      }}
                      className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                    >
                      {mergedRooms
                        .filter((r) => r.isAvailable)
                        .map((room) => (
                          <option key={room.id} value={room.id}>
                            {room.name}
                            {room.pricePerNight != null
                              ? ` — ${formatCurrency(room.pricePerNight, config.currencySymbol)}/night`
                              : ''}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-rooms-count"
                      className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
                    >
                      Number of Rooms *
                    </label>
                    <select
                      id="booking-rooms-count"
                      value={roomsCount}
                      onChange={(e) => setRoomsCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                    >
                      {Array.from({ length: maxRoomSelector }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Room' : 'Rooms'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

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
                        {Array.from(
                          { length: Math.max(2, maxGuestsAllowed) },
                          (_, i) => i + 1
                        ).map((n) => (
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

                {/* Live Availability Status Strip */}
                <div aria-live="polite">
                  {checkingAvailability ? (
                    <div className="rounded-xl bg-stone-100 border border-stone-200 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-stone-700">
                      <Loader2 className="w-4 h-4 animate-spin text-[#0B3B24]" />
                      <span>Checking real-time room availability for your dates...</span>
                    </div>
                  ) : availability ? (
                    <div
                      className={`rounded-xl border px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm ${
                        availability.available
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-red-50 border-red-200 text-red-900'
                      }`}
                    >
                      {availability.available ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-semibold">
                          {availability.available
                            ? `Available: ${availability.remainingUnits} of ${availability.totalUnits} unit(s) open for ${nights} night(s)`
                            : 'Unavailable for Selected Dates'}
                        </p>
                        {!availability.available && availability.reason && (
                          <p className="mt-0.5">{availability.reason}</p>
                        )}
                      </div>
                    </div>
                  ) : availabilityError ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
                      {availabilityError}
                    </div>
                  ) : null}
                </div>

                {totalGuests > maxGuestsAllowed && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
                    Total guests ({totalGuests}) exceeds maximum occupancy ({maxGuestsAllowed}) for{' '}
                    {roomsCount} {selectedRoom?.name}.
                  </div>
                )}

                {/* Guest Details */}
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
                    placeholder="Early check-in request, ground floor preference, airport pickup notes..."
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>

                <div className="rounded-2xl bg-[#F5EED8] border border-[#C9A227]/50 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#0B3B24]">
                  <Info className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Reservation &amp; Bank Transfer Confirmation</p>
                    <p className="text-[#1E2421]/85 mt-0.5">{config.bookingPolicy}</p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={checkingAvailability || (availability !== null && !availability.available)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 text-sm tracking-wide shadow-md transition-colors cursor-pointer"
                >
                  <span>Continue to Booking Summary</span>
                </button>
              </form>
            ) : (
              <div className="rounded-3xl bg-white border-2 border-[#C9A227]/60 p-7 sm:p-9 shadow-md space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A227]">
                      Step 2 of 2 &bull; Final Summary
                    </p>
                    <h2 className="font-display text-3xl font-semibold text-[#0B3B24]">
                      Review Reservation &amp; Continue to WhatsApp
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage('form')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3B24] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#C9A227]" />
                    Edit Booking Details
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#FAF9F6] rounded-2xl border border-stone-200 p-6 text-sm">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-stone-500">
                      Stay Details
                    </h3>
                    <p>
                      <span className="text-stone-500 block text-xs">Selected Suite</span>
                      <strong className="text-[#0B3B24] text-base">{selectedRoom?.name}</strong>
                    </p>
                    <p>
                      <span className="text-stone-500 block text-xs">Rooms &amp; Guests</span>
                      <strong className="text-[#1E2421]">
                        {roomsCount} {roomsCount === 1 ? 'Room' : 'Rooms'} &bull; {adults} Adult
                        {adults > 1 ? 's' : ''}
                        {children > 0 ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''}
                      </strong>
                    </p>
                    <p>
                      <span className="text-stone-500 block text-xs">Check-in</span>
                      <strong className="text-[#1E2421]">{formatDisplayDate(checkIn)}</strong>
                    </p>
                    <p>
                      <span className="text-stone-500 block text-xs">Check-out</span>
                      <strong className="text-[#1E2421]">{formatDisplayDate(checkOut)}</strong>
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-stone-500">
                      Guest Details
                    </h3>
                    <p>
                      <span className="text-stone-500 block text-xs">Full Name</span>
                      <strong className="text-[#1E2421]">{customerName}</strong>
                    </p>
                    <p>
                      <span className="text-stone-500 block text-xs">Email Address</span>
                      <strong className="text-[#1E2421]">{customerEmail}</strong>
                    </p>
                    <p>
                      <span className="text-stone-500 block text-xs">Phone Number</span>
                      <strong className="text-[#1E2421]">{customerPhone}</strong>
                    </p>
                    {specialRequests.trim() && (
                      <p>
                        <span className="text-stone-500 block text-xs">Special Requests</span>
                        <span className="text-[#1E2421]">{specialRequests}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Final Pricing Table */}
                <div className="rounded-2xl bg-[#0B3B24] text-white p-6 space-y-3">
                  <div className="flex justify-between text-sm text-white/80">
                    <span>Price per night</span>
                    <span>{formatCurrency(pricePerNight, config.currencySymbol)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-white/80">
                    <span>
                      Duration &times; Rooms ({nights} {nights === 1 ? 'night' : 'nights'} &times;{' '}
                      {roomsCount})
                    </span>
                    <span>
                      {nights} &times; {roomsCount}
                    </span>
                  </div>
                  <div className="border-t border-white/20 pt-3 flex justify-between items-baseline">
                    <span className="font-semibold text-base">Total Amount Payable</span>
                    <span className="font-display text-3xl font-bold text-[#E6C767]">
                      {formatCurrency(estimatedTotal, config.currencySymbol)}
                    </span>
                  </div>
                </div>

                {/* Bank Transfer Instructions Preview */}
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#C9A227]/60 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#0B3B24] flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[#C9A227]" />
                      Bank Transfer Details
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B3B24]/25 px-3 py-1.5 text-xs font-semibold text-[#0B3B24] hover:bg-stone-100 cursor-pointer"
                    >
                      {copiedAccount ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#C9A227]" />
                      )}
                      <span>{copiedAccount ? 'Copied' : 'Copy Account No.'}</span>
                    </button>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-1">
                    <div className="rounded-xl bg-white border border-stone-200 p-3">
                      <dt className="text-[11px] uppercase tracking-wider text-stone-500">Bank</dt>
                      <dd className="font-semibold text-[#0B3B24] mt-0.5">
                        {config.bankDetails.bankName}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white border border-stone-200 p-3">
                      <dt className="text-[11px] uppercase tracking-wider text-stone-500">
                        Account Number
                      </dt>
                      <dd className="font-mono font-bold text-[#0B3B24] text-base mt-0.5">
                        {config.bankDetails.accountNumber}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white border border-stone-200 p-3">
                      <dt className="text-[11px] uppercase tracking-wider text-stone-500">
                        Account Name
                      </dt>
                      <dd className="font-semibold text-[#0B3B24] mt-0.5">
                        {config.bankDetails.accountName}
                      </dd>
                    </div>
                  </dl>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Please transfer the exact booking amount (
                    <strong>{formatCurrency(estimatedTotal, config.currencySymbol)}</strong>) and
                    send your payment proof to our hotel on WhatsApp. Your reservation is saved as{' '}
                    <strong>Pending Payment</strong> until verified by our reception team.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-stone-600">
                  <ShieldCheck className="w-4 h-4 text-[#0B3B24]" />
                  <span>
                    Clicking below saves your reservation reference first and opens WhatsApp with all booking &amp; bank transfer details pre-filled.
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setStage('form')}
                    disabled={submittingReservation}
                    className="sm:w-1/3 rounded-xl border border-[#0B3B24]/30 text-[#0B3B24] font-semibold py-4 text-sm hover:bg-stone-50 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleContinueToWhatsApp}
                    disabled={submittingReservation}
                    className="sm:w-2/3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] hover:bg-[#b5901f] disabled:opacity-60 text-[#072818] font-bold py-4 text-sm tracking-wide shadow-md transition-colors cursor-pointer"
                  >
                    {submittingReservation ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Reservation...</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4" />
                        <span>Continue to WhatsApp</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Live Summary */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-white border border-[#C9A227]/40 p-6 shadow-md space-y-5">
              <h3 className="font-display text-2xl font-semibold text-[#0B3B24] border-b border-stone-200 pb-3">
                Booking Summary
              </h3>

              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">Room</dt>
                  <dd className="font-semibold text-[#0B3B24]">{selectedRoom?.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Number of Rooms</dt>
                  <dd className="font-semibold text-[#1E2421]">{roomsCount}</dd>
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
                  <dt className="text-stone-500">Number of Nights</dt>
                  <dd className="font-semibold text-[#1E2421]">
                    {nights} Night{nights === 1 ? '' : 's'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Price per Night</dt>
                  <dd className="font-semibold text-[#1E2421]">
                    {formatCurrency(pricePerNight, config.currencySymbol)}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-stone-200 pt-4 space-y-1">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-[#0B3B24]">Total Amount Payable</span>
                  <span className="text-2xl font-bold text-[#0B3B24]">
                    {formatCurrency(estimatedTotal, config.currencySymbol)}
                  </span>
                </div>
                <p className="text-xs text-stone-500 pt-1">
                  Confirmed once bank transfer proof is verified by reception on WhatsApp.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-5 space-y-3 text-xs text-stone-600">
              <p className="font-semibold text-[#0B3B24]">Need Assistance Before Booking?</p>
              <p>
                Speak with Galaxy Cottage reception on WhatsApp or call {config.phonePrimary}.
              </p>
              <a
                href={buildWhatsAppUrl(
                  config.whatsappNumber,
                  `Hello ${config.hotelName}! I have a question before booking ${selectedRoom?.name || 'a suite'}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-semibold text-[#0B3B24] hover:text-[#145A38]"
              >
                <MessageCircle className="w-4 h-4 text-[#C9A227]" />
                <span>Chat with Reception on WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
