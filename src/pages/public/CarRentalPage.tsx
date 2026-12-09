import React, { useState } from 'react'
import {
  Calendar,
  Car,
  Check,
  Clock,
  Copy,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Users,
} from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { useToast } from '../../context/ToastContext'
import {
  GALAXY_RIDES_CONTENT,
  RIDE_SERVICE_TYPES,
  type RideServiceType,
} from '../../data/carRentalData'
import {
  buildWhatsAppRideEnquiryMessage,
  buildWhatsAppUrl,
  todayISO,
} from '../../lib/formatters'
import { DynamicIcon } from '../../lib/icons'

export function CarRentalPage() {
  const { config } = useSiteData()
  const { showToast } = useToast()

  const today = todayISO()
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [serviceType, setServiceType] = useState<RideServiceType>('Airport Transfers')
  const [pickupLocation, setPickupLocation] = useState('')
  const [destination, setDestination] = useState('')
  const [travelDate, setTravelDate] = useState(today)
  const [pickupTime, setPickupTime] = useState('09:00')
  const [passengers, setPassengers] = useState(1)
  const [notes, setNotes] = useState('')

  const [readyPayload, setReadyPayload] = useState<{
    message: string
    url: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSelectService = (service: RideServiceType) => {
    setServiceType(service)
    const formEl = document.getElementById('ride-enquiry-form')
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleSubmitRide = (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !pickupLocation.trim() ||
      !destination.trim()
    ) {
      showToast(
        'Please complete your name, phone number, pickup location, and destination.',
        'error'
      )
      return
    }

    const message = buildWhatsAppRideEnquiryMessage({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      serviceType,
      pickupLocation: pickupLocation.trim(),
      destination: destination.trim(),
      travelDate,
      pickupTime,
      passengers,
      notes: notes.trim() || undefined,
    })

    const url = buildWhatsAppUrl(config.whatsappNumber, message)
    setReadyPayload({ message, url })

    showToast('Opening WhatsApp with your Galaxy Rides enquiry...', 'success')
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    if (!readyPayload) return
    try {
      await navigator.clipboard.writeText(readyPayload.message)
      setCopied(true)
      showToast('Ride enquiry copied to clipboard.', 'success')
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      showToast('Unable to copy automatically. Please copy the message shown.', 'error')
    }
  }

  return (
    <div className="bg-[#0A0A0A] text-white min-h-screen pt-20">
      {/* 1. BLACK & GOLD HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/30 py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
        <img
          src={GALAXY_RIDES_CONTENT.heroImage}
          alt="Galaxy Rides Executive Sedan"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#0A0A0A]/85 to-[#0A0A0A]/60" />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-[#D4AF37]/50 bg-[#141414]/90 px-4 py-1.5">
              <img
                src={GALAXY_RIDES_CONTENT.badgeUrl}
                alt="Galaxy Rides Crest"
                className="w-6 h-6 rounded-md"
              />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#E6C767]">
                {GALAXY_RIDES_CONTENT.brandName} &bull; {config.hotelName}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.12]">
              {GALAXY_RIDES_CONTENT.heroHeading}
            </h1>

            <p className="text-base sm:text-lg text-stone-300 leading-relaxed max-w-2xl">
              {GALAXY_RIDES_CONTENT.heroSubheading}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#ride-enquiry-form"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] hover:bg-[#c29b27] text-[#0A0A0A] font-bold px-7 py-3.5 text-sm shadow-lg transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Book Your Ride on WhatsApp</span>
              </a>
              <a
                href={`tel:${config.phonePrimary}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#141414]/80 hover:bg-[#1E1E1E] text-[#E6C767] font-semibold px-6 py-3.5 text-sm transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call Dispatch: {config.phonePrimary}</span>
              </a>
            </div>
          </div>

          {/* Flyer-Style Brand Highlight Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#121212]/95 border border-[#D4AF37]/45 p-7 sm:p-8 shadow-2xl space-y-6">
              <div className="flex items-center gap-4 border-b border-[#D4AF37]/20 pb-5">
                <img
                  src={GALAXY_RIDES_CONTENT.badgeUrl}
                  alt="Galaxy Rides Logo"
                  className="w-16 h-16 rounded-2xl border border-[#D4AF37]/50"
                />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37] font-bold">
                    Official Hotel Transport
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-white">
                    {GALAXY_RIDES_CONTENT.brandName}
                  </h2>
                  <p className="text-xs text-stone-400">{GALAXY_RIDES_CONTENT.tagline}</p>
                </div>
              </div>

              <ul className="space-y-3 text-sm text-stone-200">
                {RIDE_SERVICE_TYPES.map((srv) => (
                  <li key={srv} className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                      <span>{srv}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectService(srv)}
                      className="text-xs font-semibold text-[#E6C767] hover:underline cursor-pointer"
                    >
                      Request &rarr;
                    </button>
                  </li>
                ))}
              </ul>

              <div className="text-xs text-stone-400 space-y-1">
                <p>
                  <strong className="text-[#E6C767]">Dispatch Base:</strong> {config.address}
                </p>
                <p>
                  <strong className="text-[#E6C767]">Hotlines:</strong> {config.phonePrimary} /{' '}
                  {config.phoneSecondary}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FIVE CORE SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            Tailored Mobility Services
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white">
            Executive Rides for Every Occasion
          </h2>
          <p className="text-sm sm:text-base text-stone-400">
            Select any service below to pre-fill your ride request and coordinate directly with our team via WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {GALAXY_RIDES_CONTENT.services.map((service) => (
            <article
              key={service.id}
              className="group rounded-2xl bg-[#141414] border border-[#D4AF37]/25 hover:border-[#D4AF37] overflow-hidden shadow-lg transition-all flex flex-col"
            >
              <div className="relative h-52 overflow-hidden bg-black">
                <img
                  src={service.imageUrl}
                  alt={service.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 p-2.5 rounded-xl bg-[#0A0A0A]/90 border border-[#D4AF37]/50 text-[#E6C767]">
                  <DynamicIcon name={service.icon} className="w-5 h-5" />
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-semibold text-white">
                    {service.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#D4AF37]">{service.shortDescription}</p>
                  <p className="text-sm text-stone-300 leading-relaxed">{service.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectService(service.title)}
                  className="w-full rounded-xl border border-[#D4AF37]/50 hover:bg-[#D4AF37] text-[#E6C767] hover:text-[#0A0A0A] font-semibold py-2.5 text-xs tracking-wide transition-colors cursor-pointer"
                >
                  Select {service.title}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. FLEET & CHAUFFEUR STANDARDS */}
      <section className="bg-[#111111] border-y border-[#D4AF37]/25 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GALAXY_RIDES_CONTENT.standards.map((std, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#181818] border border-[#D4AF37]/25 p-6 space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#E6C767]">
                  <DynamicIcon name={std.icon} className="w-5 h-5" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-white">{std.title}</h3>
                <p className="text-sm text-stone-300 leading-relaxed">{std.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GALAXY_RIDES_CONTENT.fleetGallery.map((car, idx) => (
              <div
                key={idx}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4AF37]/30 bg-black"
              >
                <img
                  src={car.imageUrl}
                  alt={car.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-display text-xl font-semibold text-white">{car.title}</p>
                  <p className="text-xs text-[#E6C767]">{car.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CAR RENTAL WHATSAPP ENQUIRY FORM */}
      <section
        id="ride-enquiry-form"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmitRide}
            className="lg:col-span-8 rounded-3xl bg-[#141414] border border-[#D4AF37]/40 p-7 sm:p-9 shadow-2xl space-y-6"
          >
            <div className="border-b border-white/10 pb-4">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
                Galaxy Rides Booking Desk
              </p>
              <h2 className="font-display text-3xl font-semibold text-white mt-1">
                Car Rental &amp; Chauffeur Enquiry
              </h2>
              <p className="text-xs sm:text-sm text-stone-400 mt-1">
                Complete your trip details and continue to WhatsApp to confirm vehicle availability and pricing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ride-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Customer Name *
                </label>
                <input
                  id="ride-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>

              <div>
                <label
                  htmlFor="ride-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="ride-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 0803 123 4567"
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>

              <div>
                <label
                  htmlFor="ride-pickup"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Pickup Location *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="ride-pickup"
                    type="text"
                    required
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    placeholder="e.g. Galaxy Cottage Hotel / Owerri Airport"
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ride-destination"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Destination *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="ride-destination"
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Awka / Onitsha / Orlu / Ihiala"
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ride-date"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Travel Date *
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="ride-date"
                    type="date"
                    min={today}
                    required
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ride-time"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Pickup Time *
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="ride-time"
                    type="time"
                    required
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ride-passengers"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Number of Passengers *
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="ride-passengers"
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 14].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Passenger' : 'Passengers'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ride-service"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
                >
                  Service Type *
                </label>
                <div className="relative">
                  <Car className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="ride-service"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as RideServiceType)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  >
                    {RIDE_SERVICE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="ride-notes"
                className="block text-xs font-semibold uppercase tracking-wider text-[#E6C767] mb-1.5"
              >
                Flight Details / Vehicle Preference (Optional)
              </label>
              <textarea
                id="ride-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Flight arrival time, luggage count, sedan vs SUV preference, return trip request..."
                className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] text-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>

            <div className="rounded-2xl bg-[#1E1A0F] border border-[#D4AF37]/40 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#E6C767]">
              <Info className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>
                All rides are dispatched and confirmed directly with {config.hotelName} via WhatsApp.
              </span>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#c29b27] text-[#0A0A0A] font-bold py-4 text-sm tracking-wide shadow-lg transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Book Your Ride on WhatsApp</span>
            </button>
          </form>

          {/* Right Info & Fallback Card */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-3xl bg-[#141414] border border-[#D4AF37]/30 p-6 space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#E6C767]">
                Ride Summary
              </h3>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Service</dt>
                  <dd className="font-semibold text-white text-right">{serviceType}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Travel Date</dt>
                  <dd className="font-semibold text-white">{travelDate}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Pickup Time</dt>
                  <dd className="font-semibold text-white">{pickupTime}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Passengers</dt>
                  <dd className="font-semibold text-white">{passengers}</dd>
                </div>
              </dl>
              <div className="pt-3 border-t border-white/10 text-xs text-stone-400">
                Need immediate pickup? Call {config.phonePrimary} or {config.phoneSecondary}.
              </div>
            </div>

            {readyPayload && (
              <div className="rounded-3xl bg-[#1B180E] border border-[#D4AF37] p-6 space-y-4">
                <h4 className="font-display text-xl font-semibold text-[#E6C767]">
                  Ride Enquiry Ready
                </h4>
                <p className="text-xs text-stone-300">
                  If WhatsApp did not open automatically, click below or copy your formatted ride details.
                </p>
                <div className="flex flex-col gap-2.5">
                  <a
                    href={readyPayload.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] text-[#0A0A0A] font-bold py-3 text-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open WhatsApp Now</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 text-white font-semibold py-2.5 text-xs cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-[#D4AF37]" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#D4AF37]" />
                    )}
                    <span>{copied ? 'Copied!' : 'Copy Ride Details'}</span>
                  </button>
                </div>
                <pre className="text-[11px] text-stone-300 bg-black/60 rounded-xl p-3 whitespace-pre-wrap font-sans max-h-48 overflow-y-auto border border-white/10">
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
