import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BedDouble, Calendar, Info, MessageCircle, Users } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { ROOMS } from '../../data/roomsData'
import {
  addDaysISO,
  buildWhatsAppUrl,
  calculateNights,
  formatCurrency,
  todayISO,
} from '../../lib/formatters'
import { DynamicIcon } from '../../lib/icons'

export function RoomDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { config } = useSiteData()

  const room = ROOMS.find((r) => r.slug === id || r.id === id) || null
  const similarRooms = room
    ? ROOMS.filter((item) => item.id !== room.id && item.isAvailable).slice(0, 3)
    : []

  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const today = todayISO()
  const [checkIn, setCheckIn] = useState(today)
  const [checkOut, setCheckOut] = useState(addDaysISO(today, 1))
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [roomsCount, setRoomsCount] = useState(1)

  const nights = calculateNights(checkIn, checkOut)
  const estimatedTotal =
    room && room.pricePerNight != null ? nights * room.pricePerNight * roomsCount : null

  const handleBookRoom = (e: React.FormEvent) => {
    e.preventDefault()
    if (!room) return
    const params = new URLSearchParams({
      room: room.id,
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children),
      rooms: String(roomsCount),
    })
    navigate(`/booking?${params.toString()}`)
  }

  if (!room) {
    return (
      <div className="pt-32 pb-20 max-w-2xl mx-auto px-4 text-center space-y-4">
        <BedDouble className="w-12 h-12 text-[#C9A227] mx-auto" />
        <h1 className="font-display text-3xl font-semibold text-[#0B3B24]">Room Not Found</h1>
        <p className="text-sm text-stone-600">
          The suite you requested could not be found. Browse our rooms or enquire directly on WhatsApp.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 rounded-full border border-[#0B3B24]/30 text-[#0B3B24] px-6 py-3 text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Rooms &amp; Suites
          </Link>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] text-[#072818] px-6 py-3 text-xs font-bold tracking-wide"
          >
            <Calendar className="w-4 h-4" />
            BOOK NOW
          </Link>
        </div>
      </div>
    )
  }

  const images = room.images

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <Link
          to="/rooms"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3B24] hover:text-[#145A38]"
        >
          <ArrowLeft className="w-4 h-4 text-[#C9A227]" />
          <span>Back to All Rooms &amp; Suites</span>
        </Link>

        {/* Main Gallery + Booking Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          {/* Left 2 Columns: Photos & Details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-3">
              <div className="relative h-[380px] sm:h-[480px] rounded-3xl overflow-hidden bg-[#072818] shadow-md border border-stone-200 flex items-center justify-center">
                <img
                  src={images[activeImageIdx]?.url}
                  alt={images[activeImageIdx]?.caption || room.name}
                  className="max-h-full max-w-full object-contain"
                />
                {room.categoryName && (
                  <span className="absolute top-4 left-4 rounded-full bg-[#0B3B24]/90 text-[#E6C767] text-xs font-semibold px-4 py-1.5 backdrop-blur-sm border border-[#C9A227]/40">
                    {room.categoryName}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                        idx === activeImageIdx
                          ? 'border-[#C9A227] ring-2 ring-[#C9A227]/40'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt="" loading="lazy" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-stone-200 pb-5">
                <div>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3B24]">
                    {room.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-stone-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#C9A227]" />
                      Max {room.maxOccupancy} Guests ({room.maxAdults} Adults, {room.maxChildren} Children)
                    </span>
                    <span>&bull;</span>
                    <span>{room.bedConfiguration}</span>
                    {room.roomSize && (
                      <>
                        <span>&bull;</span>
                        <span>{room.roomSize}</span>
                      </>
                    )}
                  </div>
                </div>

                {room.pricePerNight != null && (
                  <div className="text-left sm:text-right">
                    <span className="text-2xl sm:text-3xl font-bold text-[#0B3B24]">
                      {formatCurrency(room.pricePerNight, config.currencySymbol)}
                    </span>
                    <span className="block text-xs text-stone-500">per night</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-2xl font-semibold text-[#0B3B24]">
                  Suite Description
                </h2>
                <p className="text-stone-600 leading-relaxed whitespace-pre-line">
                  {room.description}
                </p>
              </div>

              {room.amenities.length > 0 && (
                <div className="pt-4 space-y-4">
                  <div className="space-y-1">
                    <h2 className="font-display text-2xl font-semibold text-[#0B3B24]">
                      Room Amenities
                    </h2>
                    {room.amenitiesPendingConfirmation && (
                      <p className="text-xs text-stone-500">
                        Proposed suite amenities listed below — kindly confirm exact in-room inclusions with reception on WhatsApp when booking.
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {room.amenities.map((am, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-xl bg-white border border-stone-200 px-4 py-3 text-sm text-[#1E2421]"
                      >
                        <DynamicIcon name={am.icon} className="w-4 h-4 text-[#C9A227] shrink-0" />
                        <span>{am.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Booking Form */}
          <aside className="rounded-3xl bg-white border border-[#C9A227]/40 shadow-lg p-6 sm:p-7 space-y-6 lg:sticky lg:top-24">
            <div className="border-b border-stone-200 pb-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A227]">
                Enquire &amp; Reserve
              </p>
              {room.pricePerNight != null ? (
                <div className="flex items-baseline justify-between mt-1">
                  <span className="font-display text-2xl font-semibold text-[#0B3B24]">
                    {formatCurrency(room.pricePerNight, config.currencySymbol)}
                  </span>
                  <span className="text-xs text-stone-500">per night</span>
                </div>
              ) : (
                <p className="text-sm font-semibold text-[#0B3B24] mt-1">
                  Rates &amp; availability confirmed on WhatsApp
                </p>
              )}
            </div>

            <form onSubmit={handleBookRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Check-in Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#C9A227] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={today}
                    value={checkIn}
                    onChange={(e) => {
                      const val = e.target.value
                      setCheckIn(val)
                      if (checkOut <= val) setCheckOut(addDaysISO(val, 1))
                    }}
                    required
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Check-out Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#C9A227] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={addDaysISO(checkIn, 1)}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Rooms
                  </label>
                  <select
                    aria-label="Number of rooms"
                    value={roomsCount}
                    onChange={(e) => setRoomsCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-2.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Adults
                  </label>
                  <select
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-2.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  >
                    {Array.from({ length: room.maxAdults * roomsCount }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Children
                  </label>
                  <select
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-2.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  >
                    {Array.from(
                      {
                        length:
                          Math.max(
                            0,
                            Math.min(room.maxChildren * roomsCount, room.maxOccupancy * roomsCount - adults)
                          ) + 1,
                      },
                      (_, i) => i
                    ).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {estimatedTotal != null && (
                <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>
                      {formatCurrency(room.pricePerNight!, config.currencySymbol)} &times; {nights}{' '}
                      {nights === 1 ? 'night' : 'nights'} &times; {roomsCount}{' '}
                      {roomsCount === 1 ? 'room' : 'rooms'}
                    </span>
                    <span className="font-semibold text-[#1E2421]">
                      {formatCurrency(estimatedTotal, config.currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-[#0B3B24]">
                    <span>Estimated Total</span>
                    <span>{formatCurrency(estimatedTotal, config.currencySymbol)}</span>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-xl bg-[#F5EED8] border border-[#C9A227]/40 p-3 text-xs text-[#0B3B24]">
                <Info className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
                <span>
                  <strong>Reservation &amp; Payment:</strong> Continue to check live availability, enter guest details, receive bank transfer instructions, and send proof via WhatsApp.
                </span>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-bold py-3.5 text-xs tracking-wide shadow-md transition-colors cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#E6C767]" />
                <span>BOOK NOW</span>
              </button>

              <a
                href={buildWhatsAppUrl(
                  config.whatsappNumber,
                  `Hello ${config.hotelName}! I would like to ask about ${room.name}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#0B3B24]/30 hover:border-[#0B3B24] text-[#0B3B24] font-semibold py-2.5 text-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C9A227]" />
                <span>Ask About This Room on WhatsApp</span>
              </a>
            </form>
          </aside>
        </div>

        {/* Similar Rooms */}
        {similarRooms.length > 0 && (
          <section className="pt-10 border-t border-stone-200 space-y-6">
            <h2 className="font-display text-3xl font-semibold text-[#0B3B24]">
              Similar Rooms &amp; Suites
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {similarRooms.map((item) => (
                <Link
                  key={item.id}
                  to={`/rooms/${item.slug || item.id}`}
                  className="group rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="aspect-[4/5] bg-stone-200 overflow-hidden">
                    <img
                      src={item.images[0]?.url}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#0B3B24]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-stone-500">Up to {item.maxOccupancy} guests</p>
                    </div>
                    {item.pricePerNight != null && (
                      <span className="font-bold text-sm text-[#0B3B24]">
                        {formatCurrency(item.pricePerNight, config.currencySymbol)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
