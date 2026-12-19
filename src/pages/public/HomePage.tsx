import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Car,
  Check,
  MessageCircle,
  Phone,
  Search,
  Star,
  Users,
} from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { GALAXY_RIDES_CONTENT, RIDE_SERVICE_TYPES } from '../../data/carRentalData'
import { FACILITIES } from '../../data/facilitiesData'
import { GALLERY_IMAGES } from '../../data/galleryData'
import { APARTMENT_SHOWCASE, ROOMS } from '../../data/roomsData'
import { TESTIMONIALS } from '../../data/testimonialsData'
import { addDaysISO, buildWhatsAppUrl, formatCurrency, todayISO } from '../../lib/formatters'
import { DynamicIcon } from '../../lib/icons'

export function HomePage() {
  const { config, homepage } = useSiteData()
  const navigate = useNavigate()

  const today = todayISO()
  const [checkIn, setCheckIn] = useState(today)
  const [checkOut, setCheckOut] = useState(addDaysISO(today, 1))
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)

  const featuredRooms = (() => {
    const flagged = ROOMS.filter((r) => r.isFeatured && r.isAvailable)
    if (flagged.length > 0) return flagged.slice(0, 6)
    return ROOMS.filter((r) => r.isAvailable).slice(0, 6)
  })()

  const homepageFacilities = FACILITIES.filter((f) => f.showOnHomepage).slice(0, 8)
  const previewGallery = GALLERY_IMAGES.slice(0, 6)

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams({
      checkIn,
      checkOut: checkOut <= checkIn ? addDaysISO(checkIn, 1) : checkOut,
      adults: String(adults),
      children: String(children),
    })
    navigate(`/booking?${params.toString()}`)
  }

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[88vh] flex items-center pt-28 pb-32 overflow-hidden bg-[#072818]">
        <img
          src={homepage.hero.backdropImage}
          alt={config.hotelName}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#072818]/95 via-[#0B3B24]/85 to-[#072818]/75" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A227]/60 bg-[#072818]/70 backdrop-blur-sm px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-[#E6C767]">
              <span>{config.hotelName}</span>
              <span className="text-[#C9A227]">&bull;</span>
              <span>Ihiala, Anambra</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.12] tracking-tight">
              {homepage.hero.heading}
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              {homepage.hero.subheading}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold px-7 py-3.5 text-sm shadow-lg transition-all hover:-translate-y-0.5"
              >
                <Calendar className="w-4 h-4" />
                <span>{homepage.hero.primaryCtaText}</span>
              </Link>
              <a
                href={buildWhatsAppUrl(
                  config.whatsappNumber,
                  `Hello ${config.hotelName}! I would like to inquire about room availability.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E6C767]/60 bg-[#0B3B24]/80 hover:bg-[#145A38] backdrop-blur-sm text-white font-semibold px-6 py-3.5 text-sm transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#E6C767]" />
                <span>Chat on WhatsApp</span>
              </a>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-medium px-6 py-3.5 text-sm transition-all"
              >
                <span>{homepage.hero.secondaryCtaText}</span>
              </Link>
            </div>
          </div>

          {/* Official Hotel Exterior Architectural Showcase (Natural Portrait Ratio) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-sm rounded-3xl overflow-hidden border-2 border-[#C9A227]/60 shadow-2xl bg-[#0B3B24]">
              <img
                src={homepage.hero.exteriorImage}
                alt={`${config.hotelName} Exterior`}
                className="w-full aspect-[3/4] object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#072818]/95 via-[#072818]/60 to-transparent p-5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C767] font-semibold">
                  {config.tagline}
                </p>
                <p className="font-display text-xl font-semibold text-white leading-snug">
                  Ubuluisiuzor by Orlu Road, Ihiala, Anambra State, Nigeria
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK BOOKING SEARCH BAR */}
      <section className="relative z-20 -mt-16 px-4 sm:px-6 lg:px-8">
        <form
          onSubmit={handleQuickSearch}
          className="max-w-6xl mx-auto rounded-2xl bg-white shadow-xl border border-[#C9A227]/30 p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label
                htmlFor="quick-checkin"
                className="block text-xs font-semibold uppercase tracking-wider text-[#0B3B24] mb-1.5"
              >
                Check-in Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#C9A227] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="quick-checkin"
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
              <label
                htmlFor="quick-checkout"
                className="block text-xs font-semibold uppercase tracking-wider text-[#0B3B24] mb-1.5"
              >
                Check-out Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#C9A227] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="quick-checkout"
                  type="date"
                  min={addDaysISO(checkIn, 1)}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-adults"
                className="block text-xs font-semibold uppercase tracking-wider text-[#0B3B24] mb-1.5"
              >
                Adults
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-[#C9A227] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="quick-adults"
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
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
                htmlFor="quick-children"
                className="block text-xs font-semibold uppercase tracking-wider text-[#0B3B24] mb-1.5"
              >
                Children
              </label>
              <select
                id="quick-children"
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
              >
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Child' : 'Children'}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-semibold py-3 px-5 text-sm shadow-md transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#E6C767]" />
              <span>Search Available Rooms</span>
            </button>
          </div>
        </form>
      </section>

      {/* 3. PROMOTIONAL BANNER */}
      {homepage.promoBanner.enabled && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="relative rounded-2xl overflow-hidden bg-[#0B3B24] text-white border border-[#C9A227]/35 shadow-md">
            <img
              src={homepage.promoBanner.imageUrl}
              alt={homepage.promoBanner.heading}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
            <div className="relative z-10 px-6 py-7 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-block rounded-full bg-[#C9A227] text-[#072818] text-[11px] font-bold uppercase tracking-wider px-3 py-0.5">
                  {homepage.promoBanner.badge}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  {homepage.promoBanner.heading}
                </h2>
                <p className="text-sm text-white/85">{homepage.promoBanner.description}</p>
              </div>
              <Link
                to={homepage.promoBanner.ctaLink}
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold px-6 py-3 text-xs tracking-wide shrink-0 self-start lg:self-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{homepage.promoBanner.ctaText}</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 4. WELCOME SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="relative">
            <div className="aspect-[16/10] rounded-3xl overflow-hidden shadow-xl border border-stone-200">
              <img
                src={homepage.welcome.imageUrl}
                alt={homepage.welcome.heading}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:block absolute -bottom-6 -right-6 bg-[#0B3B24] text-white rounded-2xl p-6 shadow-xl border border-[#C9A227]/40 max-w-xs">
              <p className="text-xs uppercase tracking-[0.2em] text-[#E6C767]">Our Promise</p>
              <p className="font-display text-xl font-semibold mt-1">
                {config.tagline} in Every Detail
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A227]">
              {homepage.welcome.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B3B24] leading-tight">
              {homepage.welcome.heading}
            </h2>
            <p className="text-base text-stone-600 leading-relaxed">
              {homepage.welcome.description}
            </p>
            <ul className="space-y-3 pt-1">
              {homepage.welcome.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#1E2421] font-medium">
                  <span className="mt-0.5 p-1 rounded-full bg-[#0B3B24]/10 text-[#0B3B24]">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] hover:bg-[#145A38] text-white font-semibold px-7 py-3.5 text-sm transition-colors shadow-sm"
              >
                <span>{homepage.welcome.ctaText}</span>
                <ArrowRight className="w-4 h-4 text-[#E6C767]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURED ROOMS & SUITES */}
      <section className="py-20 bg-white border-y border-stone-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A227]">
                {homepage.featuredRooms.eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3B24]">
                {homepage.featuredRooms.heading}
              </h2>
              <p className="text-stone-600 text-sm sm:text-base">
                {homepage.featuredRooms.description}
              </p>
            </div>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3B24] hover:text-[#145A38] transition-colors shrink-0"
            >
              <span>View All Rooms &amp; Suites</span>
              <ArrowRight className="w-4 h-4 text-[#C9A227]" />
            </Link>
          </div>

          {featuredRooms.length === 0 ? (
            <div className="rounded-3xl border border-stone-200 bg-[#FAF9F6] p-10 text-center max-w-3xl mx-auto space-y-4">
              <BedDouble className="w-10 h-10 text-[#C9A227] mx-auto" />
              <p className="text-sm text-stone-600">Contact reception for current room rates.</p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                featuredRooms.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              } gap-6`}
            >
              {featuredRooms.map((room) => (
                <article
                  key={room.id}
                  className="group rounded-2xl bg-[#FAF9F6] border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone-200">
                    <img
                      src={room.images[0]?.url}
                      alt={room.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    {room.categoryName && (
                      <span className="absolute top-3 left-3 rounded-full bg-[#0B3B24]/90 text-[#E6C767] text-xs font-semibold px-3 py-1 backdrop-blur-sm">
                        {room.categoryName}
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-xl font-semibold text-[#0B3B24]">
                          {room.name}
                        </h3>
                        {room.pricePerNight != null && (
                          <div className="text-right shrink-0">
                            <span className="text-base font-bold text-[#0B3B24]">
                              {formatCurrency(room.pricePerNight, config.currencySymbol)}
                            </span>
                            <span className="block text-[10px] text-stone-500">per night</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-stone-600 line-clamp-2">
                        {room.shortDescription || room.description}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-stone-500">
                        <span>Up to {room.maxOccupancy} guests</span>
                        <span>&bull;</span>
                        <span>{room.bedConfiguration}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 pt-2 border-t border-stone-200">
                      <Link
                        to={`/booking?room=${room.id}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-semibold py-2.5 px-3 text-xs transition-colors"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#E6C767]" />
                        <span>BOOK NOW</span>
                      </Link>
                      <Link
                        to={`/rooms/${room.slug || room.id}`}
                        className="w-full text-center rounded-xl border border-[#0B3B24]/25 hover:border-[#0B3B24] text-[#0B3B24] font-semibold py-2 text-xs transition-colors"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Apartment Sitting Room Showcase */}
          <div className="rounded-3xl bg-[#FAF9F6] border border-stone-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center shadow-sm">
            <div className="lg:col-span-6 aspect-[4/3] bg-stone-200">
              <img
                src={APARTMENT_SHOWCASE.imageUrl}
                alt={APARTMENT_SHOWCASE.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="lg:col-span-6 p-7 sm:p-10 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C9A227]">
                {APARTMENT_SHOWCASE.subtitle}
              </p>
              <h3 className="font-display text-3xl font-semibold text-[#0B3B24]">
                {APARTMENT_SHOWCASE.title}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {APARTMENT_SHOWCASE.description}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] hover:bg-[#145A38] text-white font-bold px-6 py-2.5 text-xs tracking-wide"
                >
                  <Calendar className="w-4 h-4 text-[#E6C767]" />
                  <span>BOOK NOW</span>
                </Link>
                <a
                  href={`tel:${config.phonePrimary}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#0B3B24]/30 text-[#0B3B24] font-semibold px-5 py-2.5 text-xs hover:bg-[#0B3B24]/5"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C9A227]" />
                  <span>Call Reception</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOTEL FACILITIES */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A227]">
              {homepage.facilitiesSection.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3B24]">
              {homepage.facilitiesSection.heading}
            </h2>
            <p className="text-stone-600 text-sm sm:text-base">
              {homepage.facilitiesSection.description}
            </p>
          </div>
          <Link
            to="/facilities"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3B24] hover:text-[#145A38]"
          >
            <span>Explore All Facilities</span>
            <ArrowRight className="w-4 h-4 text-[#C9A227]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {homepageFacilities.map((facility) => (
            <Link
              key={facility.id}
              to={facility.slug === 'galaxy-rides' ? '/car-rental' : '/facilities'}
              className="group rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm hover:shadow-lg transition-all"
            >
              <div className="relative h-48 bg-[#0B3B24] overflow-hidden">
                {facility.imageUrl ? (
                  <>
                    <img
                      src={facility.imageUrl}
                      alt={facility.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#072818]/75 via-transparent to-transparent" />
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B3B24] to-[#072818]">
                    <DynamicIcon name={facility.icon} className="w-12 h-12 text-[#E6C767]" />
                  </div>
                )}
                <div className="absolute bottom-3 left-3 p-2.5 rounded-xl bg-[#0B3B24]/90 text-[#E6C767] border border-[#C9A227]/40">
                  <DynamicIcon name={facility.icon} className="w-5 h-5" />
                </div>
              </div>
              <div className="p-5 space-y-1.5">
                <h3 className="font-display text-xl font-semibold text-[#0B3B24] group-hover:text-[#145A38]">
                  {facility.name}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                  {facility.shortDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="py-20 bg-[#0B3B24] text-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">
              {homepage.whyChooseUs.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              {homepage.whyChooseUs.heading}
            </h2>
            <p className="text-white/80 text-sm sm:text-base">
              {homepage.whyChooseUs.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {homepage.whyChooseUs.items.map((pillar, index) => (
              <div
                key={index}
                className="rounded-2xl bg-[#072818]/70 border border-[#C9A227]/30 p-7 space-y-3 hover:border-[#C9A227] transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-[#C9A227]/15 border border-[#C9A227]/40 flex items-center justify-center text-[#E6C767]">
                  <DynamicIcon name={pillar.icon} className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-white">{pillar.title}</h3>
                <p className="text-sm text-white/75 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7B. PROMOTIONAL GALAXY RIDES SECTION (HOTEL CAR RENTAL SERVICE) */}
      <section className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl overflow-hidden bg-[#111111] text-white border border-[#D4AF37]/40 shadow-xl grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 h-80 lg:h-full min-h-[340px] bg-black relative">
            <img
              src={GALAXY_RIDES_CONTENT.promoSection.imageUrl}
              alt="Galaxy Rides Executive Vehicle at Galaxy Cottage Suites"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center opacity-95"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent to-[#111111]/70" />
            <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A]/85 border border-[#D4AF37]/50 px-3.5 py-1.5 text-xs font-bold text-[#E6C767]">
              <Car className="w-3.5 h-3.5" />
              <span>Galaxy Rides</span>
            </div>
          </div>

          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
              {GALAXY_RIDES_CONTENT.promoSection.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight">
              {GALAXY_RIDES_CONTENT.promoSection.heading}
            </h2>
            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              {GALAXY_RIDES_CONTENT.promoSection.description}
            </p>

            <div className="flex flex-wrap gap-2">
              {RIDE_SERVICE_TYPES.map((service) => (
                <span
                  key={service}
                  className="rounded-full border border-[#D4AF37]/35 bg-white/5 px-3 py-1 text-xs text-[#E6C767]"
                >
                  {service}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/car-rental"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] hover:bg-[#c29b27] text-[#0A0A0A] font-bold px-7 py-3.5 text-sm shadow-md transition-colors"
              >
                <Car className="w-4 h-4" />
                <span>Explore Car Rental</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. IMAGE GALLERY PREVIEW */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A227]">
              {homepage.gallerySection.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3B24]">
              {homepage.gallerySection.heading}
            </h2>
            <p className="text-stone-600 text-sm sm:text-base">
              {homepage.gallerySection.description}
            </p>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3B24] hover:text-[#145A38]"
          >
            <span>Open Full Gallery</span>
            <ArrowRight className="w-4 h-4 text-[#C9A227]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {previewGallery.map((img) => (
            <Link
              key={img.id}
              to="/gallery"
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-stone-200 shadow-sm"
            >
              <img
                src={img.imageUrl}
                alt={img.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#072818]/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[11px] uppercase tracking-wider text-[#E6C767] font-semibold">
                  {img.category}
                </span>
                <p className="font-display text-xl font-semibold">{img.title}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. TESTIMONIALS */}
      {TESTIMONIALS.length > 0 && (
        <section className="py-20 bg-white border-t border-stone-200/80 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A227]">
                {homepage.testimonialsSection.eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3B24]">
                {homepage.testimonialsSection.heading}
              </h2>
              <p className="text-stone-600 text-sm sm:text-base">
                {homepage.testimonialsSection.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-7 flex flex-col justify-between space-y-5 shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1 text-[#C9A227]">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#1E2421] leading-relaxed italic">
                      &ldquo;{t.content}&rdquo;
                    </p>
                  </div>
                  <footer className="pt-3 border-t border-stone-200">
                    <p className="font-semibold text-sm text-[#0B3B24]">{t.guestName}</p>
                    {t.guestTitle && <p className="text-xs text-stone-500">{t.guestTitle}</p>}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. CALL TO ACTION */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-[#072818] text-white overflow-hidden">
        <img
          src={homepage.cta.imageUrl}
          alt="Galaxy Cottage Suites Retreat"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#072818]/90 via-[#0B3B24]/85 to-[#072818]/90" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight">
            {homepage.cta.heading}
          </h2>
          <p className="text-base sm:text-lg text-white/85 max-w-2xl mx-auto">
            {homepage.cta.description}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold px-8 py-4 text-sm shadow-lg transition-transform hover:-translate-y-0.5"
            >
              <Calendar className="w-4 h-4" />
              <span>{homepage.cta.ctaText}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
