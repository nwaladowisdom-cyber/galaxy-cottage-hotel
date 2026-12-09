import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BedDouble, Filter, MessageCircle, Phone, Search, Users } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { APARTMENT_SHOWCASE, ROOM_CATEGORIES, ROOMS } from '../../data/roomsData'
import { buildWhatsAppUrl, formatCurrency } from '../../lib/formatters'
import { DynamicIcon } from '../../lib/icons'

export function RoomsPage() {
  const { config } = useSiteData()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [minGuests, setMinGuests] = useState<number>(1)

  const filteredRooms = useMemo(() => {
    return ROOMS.filter((room) => {
      if (selectedCategory !== 'all' && room.categoryId !== selectedCategory) return false
      if (room.maxOccupancy < minGuests) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const match =
          room.name.toLowerCase().includes(q) ||
          room.description.toLowerCase().includes(q) ||
          room.categoryName.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [selectedCategory, minGuests, searchQuery])

  return (
    <div className="pt-20">
      {/* Header */}
      <section className="bg-[#0B3B24] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#C9A227]/30">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">
            Accommodations
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold">Rooms &amp; Suites</h1>
          <p className="text-white/80 max-w-2xl mx-auto text-sm sm:text-base">
            Explore our serene guest rooms and cottage suites. Select your dates and continue to WhatsApp to confirm availability and discuss payment arrangements directly with our team.
          </p>
          <div className="pt-1 flex flex-wrap justify-center gap-3">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold px-6 py-2.5 text-xs tracking-wide"
            >
              <MessageCircle className="w-4 h-4" />
              BOOK NOW ON WHATSAPP
            </Link>
            <a
              href={buildWhatsAppUrl(
                config.whatsappNumber,
                `Hello ${config.hotelName}! I would like to inquire about available rooms and rates.`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-2.5 text-xs"
            >
              <MessageCircle className="w-4 h-4 text-[#E6C767]" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Filters Bar (shown when rooms/categories are configured) */}
        {ROOMS.length > 0 && (
          <div className="rounded-2xl bg-white border border-stone-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 mr-1">
                <Filter className="w-3.5 h-3.5 text-[#C9A227]" />
                Category:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#0B3B24] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                All Suites
              </button>
              {ROOM_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-[#0B3B24] text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search suites..."
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>

              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0B3B24]" />
                <select
                  value={minGuests}
                  onChange={(e) => setMinGuests(Number(e.target.value))}
                  aria-label="Minimum occupancy"
                  className="rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}+ Guests
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Rooms Grid or Graceful Notice */}
        {filteredRooms.length === 0 ? (
          <div className="rounded-3xl bg-white border border-stone-200 p-12 text-center max-w-2xl mx-auto space-y-4">
            <BedDouble className="w-12 h-12 text-[#C9A227] mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-[#0B3B24]">
              {ROOMS.length === 0
                ? 'Room Categories & Nightly Rates Available on Request'
                : 'No Rooms Match Your Current Filter'}
            </h2>
            <p className="text-sm text-stone-600">
              {ROOMS.length === 0
                ? 'Send us your preferred check-in dates and guest count via our WhatsApp booking form or call reception directly for current room options and nightly rates.'
                : 'Try adjusting your category filter, occupancy requirement, or search term.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {ROOMS.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all')
                    setSearchQuery('')
                    setMinGuests(1)
                  }}
                  className="rounded-full bg-[#0B3B24] text-white text-sm font-semibold px-6 py-2.5"
                >
                  Reset Filters
                </button>
              ) : (
                <>
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] text-xs font-bold px-6 py-2.5 tracking-wide"
                  >
                    <MessageCircle className="w-4 h-4" />
                    BOOK NOW ON WHATSAPP
                  </Link>
                  <a
                    href={`tel:${config.phonePrimary}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] text-white text-sm font-semibold px-6 py-2.5"
                  >
                    <Phone className="w-4 h-4 text-[#E6C767]" />
                    Call Reception: {config.phonePrimary}
                  </a>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRooms.map((room) => (
              <article
                key={room.id}
                className="group rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-stone-200 overflow-hidden">
                  <img
                    src={room.images[0]?.url}
                    alt={room.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    {room.categoryName && (
                      <span className="rounded-full bg-[#0B3B24]/90 text-[#E6C767] text-xs font-semibold px-3 py-1 backdrop-blur-sm">
                        {room.categoryName}
                      </span>
                    )}
                  </div>
                  {room.images.length > 1 && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/60 text-white text-[11px] px-2.5 py-1">
                      {room.images.length} Photos
                    </span>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-2xl font-semibold text-[#0B3B24]">
                        {room.name}
                      </h2>
                      {room.pricePerNight != null && (
                        <div className="text-right shrink-0">
                          <span className="text-lg font-bold text-[#0B3B24]">
                            {formatCurrency(room.pricePerNight, config.currencySymbol)}
                          </span>
                          <span className="block text-[11px] text-stone-500">per night</span>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-stone-600 line-clamp-2">
                      {room.shortDescription || room.description}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600 pt-1">
                      <span>Max {room.maxOccupancy} Guests</span>
                      <span>&bull;</span>
                      <span>{room.bedConfiguration}</span>
                      {room.roomSize && (
                        <>
                          <span>&bull;</span>
                          <span>{room.roomSize}</span>
                        </>
                      )}
                    </div>

                    {room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {room.amenities.slice(0, 4).map((am, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] border border-stone-200 px-2.5 py-1 text-[11px] text-stone-700"
                          >
                            <DynamicIcon name={am.icon} className="w-3 h-3 text-[#C9A227]" />
                            {am.name}
                          </span>
                        ))}
                        {room.amenities.length > 4 && (
                          <span className="text-[11px] text-stone-500 px-1.5 py-1">
                            +{room.amenities.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 pt-3 border-t border-stone-200">
                    <Link
                      to={`/rooms/${room.slug || room.id}`}
                      className="rounded-xl border border-[#0B3B24]/30 hover:border-[#0B3B24] text-[#0B3B24] font-semibold px-4 py-2.5 text-xs transition-colors"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`/booking?room=${room.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-semibold py-2.5 px-3 text-xs transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#E6C767]" />
                      <span>BOOK NOW ON WHATSAPP</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Apartment Sitting Room Showcase */}
        <div className="rounded-3xl bg-white border border-stone-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center shadow-sm">
          <div className="lg:col-span-6 aspect-[16/10] bg-stone-200">
            <img
              src={APARTMENT_SHOWCASE.imageUrl}
              alt={APARTMENT_SHOWCASE.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-7 sm:p-10 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C9A227]">
              {APARTMENT_SHOWCASE.subtitle}
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#0B3B24]">
              {APARTMENT_SHOWCASE.title}
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              {APARTMENT_SHOWCASE.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] hover:bg-[#145A38] text-white font-bold px-6 py-2.5 text-xs tracking-wide"
              >
                <MessageCircle className="w-4 h-4 text-[#E6C767]" />
                <span>BOOK NOW ON WHATSAPP</span>
              </Link>
              <a
                href={`tel:${config.phonePrimary}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#0B3B24]/30 text-[#0B3B24] font-semibold px-5 py-2.5 text-xs hover:bg-[#0B3B24]/5"
              >
                <Phone className="w-3.5 h-3.5 text-[#C9A227]" />
                <span>Call {config.phonePrimary}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
